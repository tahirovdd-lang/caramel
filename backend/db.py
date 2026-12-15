import json, os, sqlite3, threading, time
from contextlib import contextmanager
from pathlib import Path

DB = os.path.abspath(os.path.expanduser(os.getenv('DB_PATH','/app/data/shirona.sqlite3')))
LOCK = threading.RLock()
BRANCHES = {'branch_1':'Панжаб','branch_2':'Корасув'}
MENU = [
 {'id':'cake_1','category':'cakes','name':{'ru':'Торт шоколадный','uz':'Shokoladli tort','tj':'Торти шоколадӣ'},'price':65000,'emoji':'🍫'},
 {'id':'cake_2','category':'cakes','name':{'ru':'Чизкейк','uz':'Chizkeyk','tj':'Чизкейк'},'price':48000,'emoji':'🍰'},
 {'id':'dessert_1','category':'desserts','name':{'ru':'Тирамису','uz':'Tiramisu','tj':'Тирамису'},'price':42000,'emoji':'🍮'},
 {'id':'dessert_2','category':'desserts','name':{'ru':'Эклер','uz':'Ekler','tj':'Эклер'},'price':23000,'emoji':'🥐'},
]
# Legacy demo fallback only; the actual catalogue is imported on startup.
@contextmanager
def conn():
 with LOCK:
  c=sqlite3.connect(DB,timeout=20)
  c.row_factory=sqlite3.Row
  try:
   yield c
   c.commit()
  except:
   c.rollback();raise
  finally:c.close()

def init():
 os.makedirs(os.path.dirname(DB),exist_ok=True)
 with conn() as c:
  c.executescript("""CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT, name TEXT, phone TEXT, lang TEXT DEFAULT 'ru', cashback INTEGER DEFAULT 0, created_at INTEGER);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, branch TEXT NOT NULL, items TEXT NOT NULL, total INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'new', comment TEXT, phone TEXT, created_at INTEGER NOT NULL, cashback_awarded INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, order_id INTEGER UNIQUE, amount INTEGER, created_at INTEGER);
CREATE TABLE IF NOT EXISTS cake_requests(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, branch TEXT NOT NULL, phone TEXT NOT NULL, weight TEXT NOT NULL, filling TEXT, design TEXT, inscription TEXT, pickup_at TEXT NOT NULL, reference_url TEXT, status TEXT NOT NULL DEFAULT 'new', created_at INTEGER NOT NULL);""")
  columns={r[1] for r in c.execute('PRAGMA table_info(orders)')}
  if 'pickup_at' not in columns:c.execute('ALTER TABLE orders ADD COLUMN pickup_at TEXT')
  if 'cashback_used' not in columns:c.execute('ALTER TABLE orders ADD COLUMN cashback_used INTEGER NOT NULL DEFAULT 0')
  if 'request_id' not in columns:c.execute('ALTER TABLE orders ADD COLUMN request_id TEXT')
  c.execute('CREATE UNIQUE INDEX IF NOT EXISTS orders_request_unique ON orders(user_id,request_id) WHERE request_id IS NOT NULL')
  c.executescript('''CREATE TABLE IF NOT EXISTS catalog(id TEXT PRIMARY KEY, category TEXT NOT NULL, name_ru TEXT NOT NULL, name_uz TEXT, name_tj TEXT, price INTEGER NOT NULL, image_url TEXT, ingredients TEXT, weight TEXT, is_new INTEGER DEFAULT 0, is_hit INTEGER DEFAULT 0, active INTEGER DEFAULT 1, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS loyalty_events(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, amount INTEGER NOT NULL, kind TEXT NOT NULL, note TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS promos(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT, active INTEGER DEFAULT 1, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS marketing_optin(user_id INTEGER PRIMARY KEY, enabled INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS birthday_info(user_id INTEGER PRIMARY KEY, birthday TEXT);
CREATE TABLE IF NOT EXISTS birthday_gifts(user_id INTEGER NOT NULL, year INTEGER NOT NULL, PRIMARY KEY(user_id,year));''')
  # Keep historical bonus operations, but retire QR generation/redemption.
  event_columns={r[1] for r in c.execute('PRAGMA table_info(loyalty_events)')}
  if 'order_id' not in event_columns:c.execute('ALTER TABLE loyalty_events ADD COLUMN order_id INTEGER')
  c.execute('CREATE UNIQUE INDEX IF NOT EXISTS loyalty_order_kind_unique ON loyalty_events(order_id,kind) WHERE order_id IS NOT NULL')
  # One-time import: keep existing catalog edits and all customer/order data.
  c.execute('CREATE TABLE IF NOT EXISTS catalog_imports(id TEXT PRIMARY KEY, imported_at INTEGER NOT NULL)')
  if not c.execute('SELECT 1 FROM catalog_imports WHERE id=?',('shirona-products-2026-12',)).fetchone():
   items=json.loads(Path(__file__).with_name('catalog_seed.json').read_text(encoding='utf-8'))
   now=int(time.time())
   c.executemany("""INSERT OR IGNORE INTO catalog(id,category,name_ru,name_uz,name_tj,price,image_url,ingredients,weight,is_new,is_hit,active,updated_at)
    VALUES(:id,:category,:name_ru,:name_uz,:name_tj,:price,'','',:weight,0,0,1,:updated_at)""",[dict(item,updated_at=now) for item in items])
   c.execute('INSERT INTO catalog_imports VALUES(?,?)',('shirona-products-2026-12',now))
  # Revised supplier price list: keep stable IDs and all owner-managed fields.
  revision='shirona-products-2026-12-15'
  if not c.execute('SELECT 1 FROM catalog_imports WHERE id=?',(revision,)).fetchone():
   items=json.loads(Path(__file__).with_name('catalog_seed.json').read_text(encoding='utf-8'))
   now=int(time.time())
   c.executemany("""INSERT OR IGNORE INTO catalog(id,category,name_ru,name_uz,name_tj,price,image_url,ingredients,weight,is_new,is_hit,active,updated_at)
    VALUES(:id,:category,:name_ru,:name_uz,:name_tj,:price,'','',:weight,0,0,1,:updated_at)""",[dict(item,updated_at=now) for item in items])
   # Explicitly corrected names only. Preserve existing prices, photo, description,
   # availability and flags; the old sheet positions keep their IDs.
   renamed={'shirona_001','shirona_002','shirona_003','shirona_004','shirona_005','shirona_006','shirona_007',
            'shirona_069','shirona_071','shirona_072','shirona_073','shirona_107','shirona_108'}
   c.executemany("""UPDATE catalog SET category=:category,name_ru=:name_ru,name_uz=:name_uz,name_tj=:name_tj,updated_at=:updated_at WHERE id=:id""",
    [dict(item,updated_at=now) for item in items if item['id'] in renamed])
   # Retire the three explicitly deleted entries rather than erase historic IDs.
   c.execute("UPDATE catalog SET active=0,updated_at=? WHERE id IN ('shirona_027','shirona_086','shirona_087')",(now,))
   c.execute('INSERT INTO catalog_imports VALUES(?,?)',(revision,now))



def upsert_user(user,phone='',lang=''):
 with conn() as c:
  c.execute('INSERT OR IGNORE INTO users(id,username,name,created_at) VALUES(?,?,?,?)',(user['id'],user.get('username',''),user.get('first_name',''),int(time.time())))
  c.execute('UPDATE users SET username=?,name=? WHERE id=?',(user.get('username',''),user.get('first_name',''),user['id']))
  if phone:c.execute('UPDATE users SET phone=? WHERE id=?',(phone,user['id']))
  if lang in ('ru','uz','tj'):c.execute('UPDATE users SET lang=? WHERE id=?',(lang,user['id']))

def profile(uid):
 with conn() as c:
  r=c.execute('SELECT * FROM users WHERE id=?',(uid,)).fetchone()
  return dict(r) if r else None

def orders(uid):
 with conn() as c:
  return [dict(r) for r in c.execute('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC LIMIT 50',(uid,))]

class CashbackError(ValueError):
 pass

def find_order_request(uid,request_id):
 if not request_id:return None
 with conn() as c:
  r=c.execute('SELECT * FROM orders WHERE user_id=? AND request_id=?',(uid,request_id)).fetchone()
  return dict(r) if r else None

def create_order(uid,branch,items,total,phone,comment,pickup_at='',cashback_used=0,request_id=None):
 """Reserve points and create the order in one locked transaction."""
 if type(cashback_used) is not int or cashback_used<0 or cashback_used>total:
  raise CashbackError('Некорректная сумма списания')
 with conn() as c:
  c.execute('BEGIN IMMEDIATE')
  if request_id:
   old=c.execute('SELECT * FROM orders WHERE user_id=? AND request_id=?',(uid,request_id)).fetchone()
   if old:return dict(old),False
  if cashback_used:
   changed=c.execute('UPDATE users SET cashback=cashback-? WHERE id=? AND cashback>=?',(cashback_used,uid,cashback_used))
   if changed.rowcount!=1:raise CashbackError('Недостаточно бонусов')
  now=int(time.time())
  cur=c.execute('INSERT INTO orders(user_id,branch,items,total,phone,comment,created_at,pickup_at,cashback_used,request_id) VALUES(?,?,?,?,?,?,?,?,?,?)',(uid,branch,json.dumps(items,ensure_ascii=False),total,phone,comment,now,pickup_at,cashback_used,request_id))
  oid=cur.lastrowid
  if cashback_used:
   c.execute('INSERT INTO loyalty_events(user_id,amount,kind,note,created_at,order_id) VALUES(?,?,?,?,?,?)',(uid,-cashback_used,'spend','',now,oid))
  return dict(c.execute('SELECT * FROM orders WHERE id=?',(oid,)).fetchone()),True

def get_order(oid):
 with conn() as c:
  r=c.execute('SELECT * FROM orders WHERE id=?',(oid,)).fetchone()
  return dict(r) if r else None

def set_status(oid,status,expected_status=None):
 allowed={'new':{'accepted','cancelled'},'accepted':{'preparing','ready','cancelled'},'preparing':{'ready','cancelled'},'ready':{'completed','cancelled'},'completed':set(),'cancelled':set()}
 with conn() as c:
  c.execute('BEGIN IMMEDIATE')
  r=c.execute('SELECT * FROM orders WHERE id=?',(oid,)).fetchone()
  if not r:raise ValueError('Заказ не найден')
  if expected_status is not None and r['status']!=expected_status:raise ValueError('Недопустимый переход статуса')
  if status not in allowed[r['status']]:raise ValueError('Недопустимый переход статуса')
  c.execute('UPDATE orders SET status=? WHERE id=?',(status,oid))
  bonus=0
  if status=='completed' and not r['cashback_awarded']:
   bonus=(r['total']-r['cashback_used'])*5//100
   c.execute('UPDATE users SET cashback=cashback+? WHERE id=?',(bonus,r['user_id']))
   if bonus:c.execute('INSERT INTO ledger(user_id,order_id,amount,created_at) VALUES(?,?,?,?)',(r['user_id'],oid,bonus,int(time.time())))
   c.execute('UPDATE orders SET cashback_awarded=1 WHERE id=?',(oid,))
  if status=='cancelled' and r['cashback_used']:
   refund=r['cashback_used']
   c.execute('UPDATE users SET cashback=cashback+? WHERE id=?',(refund,r['user_id']))
   c.execute('INSERT INTO loyalty_events(user_id,amount,kind,note,created_at,order_id) VALUES(?,?,?,?,?,?)',(r['user_id'],refund,'refund','',int(time.time()),oid))
  return r['user_id'],bonus


def cake_request(uid,branch,phone,weight,filling,design,inscription,pickup_at,reference_url):
 with conn() as c:
  cur=c.execute('INSERT INTO cake_requests(user_id,branch,phone,weight,filling,design,inscription,pickup_at,reference_url,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)',(uid,branch,phone,weight,filling,design,inscription,pickup_at,reference_url,int(time.time())))
  return cur.lastrowid

def cashback_history(uid):
 with conn() as c:
  return [dict(r) for r in c.execute("SELECT order_id,amount,created_at,kind FROM (SELECT order_id,amount,created_at,'earn' AS kind,id AS entry_id FROM ledger WHERE user_id=? UNION ALL SELECT order_id,amount,created_at,CASE WHEN kind IN ('spend','refund') THEN kind ELSE 'adjustment' END,id AS entry_id FROM loyalty_events WHERE user_id=?) ORDER BY created_at DESC,entry_id DESC LIMIT 50",(uid,uid))]


def catalog():
 with conn() as c:
  rows=[dict(x) for x in c.execute('SELECT * FROM catalog WHERE active=1 ORDER BY category,name_ru')]
 return [{'id':r['id'],'category':r['category'],'name':{'ru':r['name_ru'],'uz':r['name_uz'] or r['name_ru'],'tj':r['name_tj'] or r['name_ru']},'price':r['price'],'price_on_request':r['id']=='shirona_130' and r['price']==0,'image_url':r['image_url'] or '','ingredients':r['ingredients'] or '','weight':r['weight'] or '','is_new':bool(r['is_new']),'is_hit':bool(r['is_hit'])} for r in rows]

def promos():
 with conn() as c:return [dict(r) for r in c.execute('SELECT * FROM promos WHERE active=1 ORDER BY id DESC LIMIT 20')]

def loyalty(uid):
 with conn() as c:return [dict(r) for r in c.execute('SELECT * FROM loyalty_events WHERE user_id=? ORDER BY id DESC LIMIT 50',(uid,))]



