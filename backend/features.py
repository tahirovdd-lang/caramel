"""Shirona admin, loyalty, promotions."""
import time,re
from aiohttp import web
import db

def setup(app,payload,owners,admins,bot,sheets):
 def scope(uid):
  return set(db.BRANCHES) if uid in owners else {b for b,ids in admins.items() if uid in ids}
 async def admin(req):
  p,u=await payload(req);allowed=scope(u['id'])
  if not allowed:raise web.HTTPForbidden(text='Нет доступа')
  with db.conn() as c:
   orders=[dict(r) for r in c.execute('SELECT * FROM orders ORDER BY id DESC LIMIT 500')]
   cakes=[dict(r) for r in c.execute('SELECT * FROM cake_requests ORDER BY id DESC LIMIT 100')]
   products=[dict(r) for r in c.execute('SELECT * FROM catalog ORDER BY category,name_ru')] if u['id'] in owners else []
   promos=[dict(r) for r in c.execute('SELECT * FROM promos ORDER BY id DESC LIMIT 50')] if u['id'] in owners else []
   clients=c.execute('SELECT COUNT(*) FROM users').fetchone()[0] if u['id'] in owners else None
  orders=[o for o in orders if o['branch'] in allowed]
  return web.json_response({'owner':u['id'] in owners,'scope':sorted(allowed),'clients':clients,'orders':orders[:80],'cakes':[c for c in cakes if c['branch'] in allowed][:50],'catalog':products,'promos':promos,'summary':{b:{'orders':sum(o['branch']==b for o in orders),'revenue':sum(o['total']-o['cashback_used'] for o in orders if o['branch']==b and o['status']=='completed'),'pending':sum(o['branch']==b and o['status'] not in ('completed','cancelled') for o in orders)} for b in allowed}})
 async def product(req):
  p,u=await payload(req)
  if u['id'] not in owners:raise web.HTTPForbidden()
  x=p.get('item',{});pid=str(x.get('id',''))[:60];category=str(x.get('category','desserts'))[:50];name=str(x.get('name_ru','')).strip()[:150]
  if not re.fullmatch('[A-Za-z0-9_-]{2,60}',pid) or not re.fullmatch('[A-Za-z0-9_-]{2,50}',category) or not name:raise web.HTTPBadRequest(text='Проверьте ID, категорию и название')
  try:price=int(x.get('price'))
  except (TypeError,ValueError):raise web.HTTPBadRequest(text='Некорректная цена')
  if not 0<=price<=100000000:raise web.HTTPBadRequest(text='Некорректная цена')
  url=str(x.get('image_url',''))[:500]
  if url and not re.fullmatch(r'https://[^\s]+',url):raise web.HTTPBadRequest(text='Фото должно иметь HTTPS ссылку')
  with db.conn() as c:c.execute("""INSERT INTO catalog(id,category,name_ru,name_uz,name_tj,price,image_url,ingredients,weight,is_new,is_hit,active,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET category=excluded.category,name_ru=excluded.name_ru,name_uz=excluded.name_uz,name_tj=excluded.name_tj,price=excluded.price,image_url=excluded.image_url,ingredients=excluded.ingredients,weight=excluded.weight,is_new=excluded.is_new,is_hit=excluded.is_hit,active=excluded.active,updated_at=excluded.updated_at""",(pid,category,name,str(x.get('name_uz',''))[:150],str(x.get('name_tj',''))[:150],price,url,str(x.get('ingredients',''))[:500],str(x.get('weight',''))[:60],int(bool(x.get('is_new'))),int(bool(x.get('is_hit'))),int(bool(x.get('active',True))),int(time.time())))
  return web.json_response({'ok':True})
 async def promo(req):
  p,u=await payload(req)
  if u['id'] not in owners:raise web.HTTPForbidden()
  title=str(p.get('title','')).strip()[:120]
  if not title:raise web.HTTPBadRequest(text='Укажите название')
  with db.conn() as c:c.execute('INSERT INTO promos(title,description,active,created_at) VALUES(?,?,1,?)',(title,str(p.get('description',''))[:700],int(time.time())))
  return web.json_response({'ok':True})
 async def preferences(req):
  p,u=await payload(req)
  with db.conn() as c:
   if type(p.get('enabled')) is bool:c.execute('INSERT INTO marketing_optin(user_id,enabled) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET enabled=excluded.enabled',(u['id'],int(p['enabled'])))
   r=c.execute('SELECT enabled FROM marketing_optin WHERE user_id=?',(u['id'],)).fetchone()
  return web.json_response({'enabled':bool(r[0]) if r else False})
 async def broadcast(req):
  p,u=await payload(req)
  if u['id'] not in owners:raise web.HTTPForbidden()
  message=str(p.get('message','')).strip()[:600]
  if not message:raise web.HTTPBadRequest(text='Введите сообщение')
  with db.conn() as c:targets=[r[0] for r in c.execute('SELECT user_id FROM marketing_optin WHERE enabled=1 LIMIT 500')]
  sent=0
  for uid in targets:
   try:await bot.send_message(uid,'🍰 Shirona Café & Bakery\n\n'+message);sent+=1
   except Exception:pass
  return web.json_response({'sent':sent,'subscribers':len(targets)})
 app.add_routes([web.post('/api/admin/overview',admin),web.post('/api/admin/product',product),web.post('/api/admin/promo',promo),web.post('/api/admin/broadcast',broadcast),web.post('/api/marketing',preferences)])

