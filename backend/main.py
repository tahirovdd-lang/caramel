import asyncio, hashlib, hmac, json, logging, os, re, time
from pathlib import Path
from datetime import datetime, timezone
import sqlite3
from urllib.parse import parse_qsl, urlparse
from html import escape
from aiohttp import web
from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo, CallbackQuery, Message
from aiogram.client.default import DefaultBotProperties
import db, sheets, features

logging.basicConfig(level=logging.INFO)
TOKEN=os.environ['BOT_TOKEN']
WEBAPP=os.environ['WEBAPP_URL']
PORT=int(os.getenv('PORT','3000'))
ENABLE_ORDERS=os.getenv('ENABLE_ORDERS','false').lower()=='true'
TEST_ORDERS=os.getenv('SHIRONA_TEST_ORDERS','false').lower()=='true'
BOT=Bot(TOKEN,default=DefaultBotProperties(parse_mode='HTML'))
DP=Dispatcher()

def ids(key):
 return {int(x.strip()) for x in os.getenv(key,'').split(',') if x.strip().isdigit()}

ADMINS={'branch_1':ids('BRANCH_1_ADMIN_IDS'),'branch_2':ids('BRANCH_2_ADMIN_IDS')}
OWNERS=ids('OWNER_IDS') | {6013591658}

def verify(init_data):
 try:
  data=dict(parse_qsl(init_data,keep_blank_values=True))
  digest=data.pop('hash')
  auth_date=int(data.get('auth_date','0'))
  if abs(time.time()-auth_date)>86400:return None
  check='\n'.join(f'{k}={v}' for k,v in sorted(data.items()))
  secret=hmac.new(b'WebAppData',TOKEN.encode(),hashlib.sha256).digest()
  expected=hmac.new(secret,check.encode(),hashlib.sha256).hexdigest()
  if not hmac.compare_digest(digest,expected):return None
  user=json.loads(data['user'])
  return user if isinstance(user.get('id'),int) else None
 except (ValueError,KeyError,TypeError,json.JSONDecodeError):return None

async def payload(req):
 try:p=await req.json()
 except Exception:raise web.HTTPBadRequest(text='Invalid JSON')
 if not isinstance(p,dict):raise web.HTTPBadRequest(text='Invalid JSON object')
 u=verify(str(p.get('init_data','')))
 if not u:raise web.HTTPUnauthorized(text='Open from Telegram')
 return p,u

async def profile(req):
 p,u=await payload(req)
 db.upsert_user(u,lang=p.get('lang',''))
 person=db.profile(u['id'])
 await sheets.mirror(person)
 return web.json_response({'user':person,'branches':db.BRANCHES,'instagram':os.getenv('INSTAGRAM_URL',''), 'orders_enabled':(ENABLE_ORDERS and all(ADMINS.values()) and bool(db.catalog())) or (TEST_ORDERS and u['id'] in OWNERS), 'cashback_payment_version':1,'test_mode':TEST_ORDERS and u['id'] in OWNERS,'admin':u['id'] in OWNERS or any(u['id'] in a for a in ADMINS.values())})

async def menu(req):
 return web.json_response({'products':db.catalog() or db.MENU,'demo':not bool(db.catalog()),'promos':db.promos(),'orders_enabled':ENABLE_ORDERS and all(ADMINS.values()) and bool(db.catalog())})

async def rewards(req):
 p,u=await payload(req)
 return web.json_response({'entries':db.cashback_history(u['id'])})

async def cake_request(req):
 p,u=await payload(req)
 branch=str(p.get('branch',''))
 if branch not in db.BRANCHES:raise web.HTTPBadRequest(text='Выберите филиал')
 phone=str(p.get('phone','')).strip()
 if not re.fullmatch(r'\+?[0-9 ()-]{9,22}',phone):raise web.HTTPBadRequest(text='Укажите телефон')
 weight=str(p.get('weight','')).strip()[:40]
 pickup=str(p.get('pickup_at','')).strip()
 try:
  pickup_dt=datetime.fromisoformat(pickup)
  if not datetime.now().replace(tzinfo=None)<pickup_dt<datetime.now().replace(tzinfo=None)+__import__('datetime').timedelta(days=90):raise ValueError()
 except ValueError:raise web.HTTPBadRequest(text='Укажите будущую дату до 90 дней')
 if not weight:raise web.HTTPBadRequest(text='Укажите вес торта')
 filling=str(p.get('filling',''))[:150];design=str(p.get('design',''))[:500];inscription=str(p.get('inscription',''))[:120]
 reference=str(p.get('reference_url','')).strip()[:500]
 if reference and not re.fullmatch(r'https://[^\s]+',reference):raise web.HTTPBadRequest(text='Укажите ссылку https:// на фото')
 db.upsert_user(u,phone=phone,lang=p.get('lang',''))
 rid=db.cake_request(u['id'],branch,phone,weight,filling,design,inscription,pickup,reference)
 await sheets.mirror(db.profile(u['id']))
 message=(f"🎂 <b>ЗАЯВКА НА ТОРТ #{rid}</b>\n🏪 {escape(db.BRANCHES[branch])}\n👤 {escape(u.get('first_name','Клиент'))} · {u['id']}\n📞 {escape(phone)}\n⚖️ {escape(weight)}\n🍓 {escape(filling)}\n🎨 {escape(design)}\n✍️ {escape(inscription)}\n📅 {escape(pickup)}\n🖼 {escape(reference)}\n\nТребует подтверждения цены и возможности изготовления.")
 delivered=0
 for admin in OWNERS|ADMINS[branch]:
  try:await BOT.send_message(admin,message);delivered+=1
  except Exception:logging.exception('Cannot notify cake admin %s',admin)
 if not delivered:raise web.HTTPServiceUnavailable(text='Администратор недоступен, свяжитесь с филиалом')
 return web.json_response({'ok':True,'request_id':rid,'admin_notified':True})

async def history(req):
 p,u=await payload(req)
 return web.json_response({'orders':db.orders(u['id'])})

async def order(req):
 p,u=await payload(req)
 production=ENABLE_ORDERS and all(ADMINS.values()) and bool(db.catalog())
 owner_test=TEST_ORDERS and u['id'] in OWNERS
 if not production and not owner_test:raise web.HTTPServiceUnavailable(text='Приём заказов пока не открыт')
 request_id=p.get('request_id')
 if request_id is not None and (not isinstance(request_id,str) or not re.fullmatch(r'[A-Za-z0-9_-]{16,100}',request_id)):raise web.HTTPBadRequest(text='Некорректный идентификатор заказа')
 existing=db.find_order_request(u['id'],request_id)
 if existing:return order_response(existing,duplicate=True)
 branch=p.get('branch')
 if branch not in db.BRANCHES:raise web.HTTPBadRequest(text='Выберите филиал')
 phone=str(p.get('phone','')).strip()
 if not re.fullmatch(r'\+?[0-9 ()-]{9,22}',phone):raise web.HTTPBadRequest(text='Укажите телефон')
 raw=p.get('items')
 if not isinstance(raw,list) or not raw or len(raw)>50:raise web.HTTPBadRequest(text='Пустая корзина')
 catalog={x['id']:x for x in (db.catalog() or db.MENU)}
 normalized=[];total=0
 for line in raw:
  if not isinstance(line,dict):raise web.HTTPBadRequest(text='Invalid item')
  item=catalog.get(line.get('id'))
  qty=line.get('qty')
  if not item or type(qty) is not int or not 1<=qty<=99:raise web.HTTPBadRequest(text='Invalid quantity')
  if item.get('price_on_request'):raise web.HTTPBadRequest(text='Price on request; submit a custom cake request')
  normalized.append({'id':item['id'],'name':item['name']['ru'],'qty':qty,'price':item['price']})
  total+=item['price']*qty
 if total>100000000:raise web.HTTPBadRequest(text='Total too high')
 expected=p.get('expected_total')
 if expected is not None and (type(expected) is not int or expected!=total):raise web.HTTPBadRequest(text='Цены изменились, обновите корзину')
 cashback_used=p.get('cashback_used',0)
 if type(cashback_used) is not int or cashback_used<0 or cashback_used>total:raise web.HTTPBadRequest(text='Некорректная сумма списания')
 if cashback_used and not request_id:raise web.HTTPBadRequest(text='Некорректный идентификатор заказа')
 comment=str(p.get('comment',''))[:500]
 pickup_at=str(p.get('pickup_at','')).strip()[:25]
 if pickup_at:
  try:
   dt=datetime.fromisoformat(pickup_at)
   if not datetime.now().replace(tzinfo=None)<dt<datetime.now().replace(tzinfo=None)+__import__('datetime').timedelta(days=30):raise ValueError()
  except ValueError:raise web.HTTPBadRequest(text='Некорректное время самовывоза')
 db.upsert_user(u,phone=phone,lang=p.get('lang',''))
 try:record,created=db.create_order(u['id'],branch,normalized,total,phone,comment,pickup_at,cashback_used,request_id)
 except db.CashbackError as e:raise web.HTTPBadRequest(text=str(e))
 if not created:return order_response(record,duplicate=True)
 oid=record['id']
 await sheets.mirror(db.profile(u['id']))
 lines='\n'.join(f"• {x['name']} × {x['qty']} — {x['price']*x['qty']:,} сум" for x in normalized)
 message=f"🍰 <b>{'ТЕСТОВЫЙ ЗАКАЗ' if owner_test and not production else 'НОВЫЙ ЗАКАЗ'} SHIRONA #{oid}</b>\n🏪 {escape(db.BRANCHES[branch])}\n👤 {escape(u.get('first_name','Клиент'))} (ID {u['id']})\n📞 {escape(phone)}\n\n{escape(lines)}\n\n💰 Товары: {total:,} сум\n🎁 Баллами: {cashback_used:,} сум\n💵 <b>К оплате: {total-cashback_used:,} сум</b>\n💬 {escape(comment)}\n🚶 Самовывоз"+(f"\n🕒 {escape(pickup_at)}" if pickup_at else "")
 kb=buttons(oid,'new')
 delivered=0
 for admin in ADMINS[branch]|OWNERS:
  try:await BOT.send_message(admin,message,reply_markup=kb);delivered+=1
  except Exception:logging.exception('Cannot notify admin %s',admin)
 if not delivered:
  logging.warning('Order %s saved but no admin notified',oid)
  # Do not leave reserved points stuck if nobody could receive a new order.
  if cashback_used:
   try:db.set_status(oid,'cancelled',expected_status='new')
   except ValueError:pass
   else:await sheets.mirror(db.profile(u['id']))
  record=db.get_order(oid)
 return order_response(record,admin_notified=bool(delivered))

def order_response(record,admin_notified=False,duplicate=False):
 person=db.profile(record['user_id'])
 return web.json_response({'ok':True,'order_id':record['id'],'total':record['total'],'cashback_used':record['cashback_used'],'payable':record['total']-record['cashback_used'],'cashback_balance':person['cashback'],'status':record['status'],'admin_notified':admin_notified,'duplicate':duplicate})

def buttons(oid,status):
 actions={'new':[('✅ Принять','accepted'),('❌ Отменить','cancelled')],'accepted':[('👩‍🍳 Готовится','preparing'),('✅ Готово','ready'),('❌ Отменить','cancelled')],'preparing':[('✅ Готово','ready'),('❌ Отменить','cancelled')],'ready':[('📦 Выдан','completed'),('❌ Отменить','cancelled')]}.get(status,[])
 return InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text=label,callback_data=f'st:{oid}:{val}')] for label,val in actions]) if actions else None

def client_status_message(oid,status,bonus,refund,lang):
 messages={
  'ru':{'order':'Заказ','accepted':'Принят','preparing':'Готовится','ready':'Готов','completed':'Выдан','cancelled':'Отменён','earned':'Начислен кешбэк','refunded':'Возвращено баллов','currency':'сум'},
  'uz':{'order':'Buyurtma','accepted':'Qabul qilindi','preparing':'Tayyorlanmoqda','ready':'Tayyor','completed':'Berildi','cancelled':'Bekor qilindi','earned':'Keshbek hisoblandi','refunded':'Ballar qaytarildi','currency':'so‘m'},
  'tj':{'order':'Фармоиш','accepted':'Қабул шуд','preparing':'Омода мешавад','ready':'Омода','completed':'Супорида шуд','cancelled':'Бекор шуд','earned':'Кешбэк ҳисоб шуд','refunded':'Холҳо баргардонида шуданд','currency':'сӯм'}
 }
 m=messages.get(lang,messages['ru'])
 text=f"🍰 {m['order']} #{oid}: {m.get(status,status)}"
 if bonus:text+=f"\n🎁 {m['earned']}: {bonus:,} {m['currency']}".replace(',',' ')
 if refund:text+=f"\n🎁 {m['refunded']}: {refund:,} {m['currency']}".replace(',',' ')
 return text

@DP.callback_query(F.data.startswith('st:'))
async def change(q:CallbackQuery):
 try:
  _,oid_s,status=q.data.split(':');oid=int(oid_s)
  record=db.get_order(oid)
  if not record:raise ValueError('Заказ не найден')
  if q.from_user.id not in ADMINS[record['branch']]|OWNERS:
   await q.answer('Нет доступа',show_alert=True);return
  uid,bonus=db.set_status(oid,status)
  person=db.profile(uid)
  await sheets.mirror(person)
  if q.message:await q.message.edit_reply_markup(reply_markup=buttons(oid,status))
  await q.answer('Статус обновлён')
  lang=person.get('lang','ru') if person else 'ru'
  try:await BOT.send_message(uid,client_status_message(oid,status,bonus,record['cashback_used'] if status=='cancelled' else 0,lang))
  except Exception:logging.exception('Cannot notify client')
 except (ValueError,KeyError) as e:await q.answer(str(e),show_alert=True)

@DP.message(CommandStart())
async def start(m:Message):
 u=m.from_user
 db.upsert_user({'id':u.id,'username':u.username or '','first_name':u.first_name or ''})
 await sheets.mirror(db.profile(u.id))
 lang=(u.language_code or 'ru').lower().split('-')[0]
 if lang=='tg':lang='tj'
 if lang not in ('ru','uz','tj'):lang='ru'
 welcome={
  'ru':('Добро пожаловать в Shirona Bakery!','Нажмите кнопку ниже.','Открыть Shirona'),
  'uz':('Shirona Bakery’ga xush kelibsiz!','Quyidagi tugmani bosing.','Shirona’ni ochish'),
  'tj':('Хуш омадед ба Shirona Bakery!','Тугмаи поёнро пахш кунед.','Кушодани Shirona')
 }
 title,prompt,button=welcome[lang]
 webapp_url=WEBAPP.rstrip('/')+'/?v=shirona-cashback-20261215' if '?' not in WEBAPP else WEBAPP+'&v=shirona-cashback-20261215'
 kb=InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text='🍰 '+button,web_app=WebAppInfo(url=webapp_url))]])
 await m.answer('🍰 <b>'+title+'</b>\n'+prompt,reply_markup=kb)

async def health(req):return web.json_response({'ok':True,'service':'shirona','orders_enabled':ENABLE_ORDERS and all(ADMINS.values()) and bool(db.catalog()),'test_mode_enabled':TEST_ORDERS})

@web.middleware
async def cors(req,handler):
 if req.method=='OPTIONS':response=web.Response(status=204)
 else:response=await handler(req)
 origin=req.headers.get('Origin','')
 allowed=urlparse(WEBAPP).scheme+'://'+urlparse(WEBAPP).netloc
 if origin==allowed:
  response.headers['Access-Control-Allow-Origin']=origin
  response.headers['Vary']='Origin'
 response.headers['Access-Control-Allow-Headers']='Content-Type'
 response.headers['Access-Control-Allow-Methods']='GET,POST,OPTIONS'
 return response

async def backup_loop():
 backup_dir=Path(os.getenv('BACKUP_DIR','/app/data/backups'))
 while True:
  try:
   backup_dir.mkdir(parents=True,exist_ok=True)
   target=backup_dir / ('shirona-'+datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S')+'.sqlite3')
   def backup():
    with sqlite3.connect(db.DB) as source, sqlite3.connect(str(target)) as destination:
     source.backup(destination)
   await asyncio.to_thread(backup)
   backups=sorted(backup_dir.glob('shirona-*.sqlite3'),reverse=True)
   for old in backups[14:]:old.unlink()
   logging.info('SQLite backup created: %s',target)
  except Exception:logging.exception('SQLite backup failed')
  await asyncio.sleep(86400)

async def main():
 db.init()
 logging.info('Shirona SQLite initialized at %s',db.DB)
 app=web.Application(middlewares=[cors],client_max_size=65536)
 features.setup(app,payload,OWNERS,ADMINS,BOT,sheets)
 app.add_routes([web.get('/api/health',health),web.get('/api/menu',menu),web.post('/api/profile',profile),web.post('/api/orders',history),web.post('/api/rewards',rewards),web.post('/api/cake-request',cake_request),web.post('/api/order',order),web.options('/{tail:.*}',health)])
 runner=web.AppRunner(app);await runner.setup();await web.TCPSite(runner,'0.0.0.0',PORT).start()
 sync_task=asyncio.create_task(sheets.periodic_sync())
 backup_task=asyncio.create_task(backup_loop())
 try:
  await sheets.mirror()
  await DP.start_polling(BOT)
 finally:
  sync_task.cancel()
  backup_task.cancel()
  await asyncio.gather(sync_task,backup_task,return_exceptions=True)
  await runner.cleanup();await BOT.session.close()
if __name__=='__main__':asyncio.run(main())


