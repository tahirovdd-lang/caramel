"""Test cashback payment against an isolated SQLite database (never production)."""
import os
import sqlite3
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import db

class CashbackTests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory()
  self.old_db=db.DB
  db.DB=str(Path(self.temp.name)/'test.sqlite3')
  # Schema from the previous deployed version, including historical balances.
  c=sqlite3.connect(db.DB)
  c.executescript("""
   CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT, name TEXT, phone TEXT, lang TEXT DEFAULT 'ru', cashback INTEGER DEFAULT 0, created_at INTEGER);
   CREATE TABLE orders(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,branch TEXT NOT NULL,items TEXT NOT NULL,total INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'new',comment TEXT,phone TEXT,created_at INTEGER NOT NULL,cashback_awarded INTEGER NOT NULL DEFAULT 0,pickup_at TEXT);
   CREATE TABLE ledger(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER,order_id INTEGER UNIQUE,amount INTEGER,created_at INTEGER);
   CREATE TABLE loyalty_events(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,amount INTEGER NOT NULL,kind TEXT NOT NULL,note TEXT,created_at INTEGER NOT NULL);
   CREATE TABLE qr_sessions(token TEXT PRIMARY KEY,user_id INTEGER NOT NULL,expires_at INTEGER NOT NULL,used_at INTEGER);
   INSERT INTO users VALUES(1,'test','Test','','ru',12000,1);
   INSERT INTO orders(user_id,branch,items,total,status,created_at,cashback_awarded) VALUES(1,'branch_1','[]',200000,'completed',1,1);
   INSERT INTO ledger(user_id,order_id,amount,created_at) VALUES(1,1,10000,1);
   INSERT INTO loyalty_events(user_id,amount,kind,note,created_at) VALUES(1,2000,'qr','historical',2);
  """)
  c.close();db.init();db.init()
 def tearDown(self):
  db.DB=self.old_db;self.temp.cleanup()
 def order(self,total=100000,used=10000,key='test-request-key-one'):
  return db.create_order(1,'branch_1',[],total,'+998900000000','',cashback_used=used,request_id=key)
 def finish(self,oid):
  db.set_status(oid,'accepted');db.set_status(oid,'ready');return db.set_status(oid,'completed')
 def balance(self):return db.profile(1)['cashback']
 def test_migration_preserves_balance_orders_and_history(self):
  self.assertEqual(self.balance(),12000)
  self.assertEqual(db.get_order(1)['cashback_used'],0)
  self.assertEqual({x['kind'] for x in db.cashback_history(1)},{'earn','adjustment'})
 def test_partial_payment_and_new_cashback_on_cash_paid(self):
  order,created=self.order();self.assertTrue(created)
  self.assertEqual(self.balance(),2000)
  self.assertEqual((order['total'],order['cashback_used']),(100000,10000))
  self.assertEqual(self.finish(order['id']),(1,4500))
  self.assertEqual(self.balance(),6500)
  with self.assertRaises(ValueError):self.finish(order['id'])
  self.assertEqual(self.balance(),6500)
  self.assertEqual(sorted((r['kind'],r['amount']) for r in db.cashback_history(1) if r['order_id']==order['id']),[('earn',4500),('spend',-10000)])
 def test_full_payment(self):
  order,_=self.order(12000,12000)
  self.assertEqual(self.balance(),0)
  self.assertEqual(self.finish(order['id']),(1,0))
  self.assertEqual(self.balance(),0)
 def test_cancel_refunds_once(self):
  order,_=self.order();db.set_status(order['id'],'cancelled')
  self.assertEqual(self.balance(),12000)
  with self.assertRaises(ValueError):db.set_status(order['id'],'cancelled')
  self.assertEqual(self.balance(),12000)
  self.assertEqual({r['kind'] for r in db.cashback_history(1) if r['order_id']==order['id']},{'spend','refund'})
 def test_validation_and_no_overdraft(self):
  for used in [-1,12001,100001,1.5,True]:
   with self.assertRaises(db.CashbackError):self.order(100000,used)
  self.assertEqual(self.balance(),12000)
  self.assertEqual(len(db.orders(1)),1)
 def test_retry_and_concurrent_orders(self):
  first,_=self.order();same,created=self.order()
  self.assertFalse(created);self.assertEqual(first['id'],same['id']);self.assertEqual(self.balance(),2000)
  db.set_status(first['id'],'cancelled')
  def try_order(i):
   try:return self.order(100000,10000,'test-concurrent-'+str(i))[1]
   except db.CashbackError:return False
  with ThreadPoolExecutor(2) as pool:results=list(pool.map(try_order,[1,2]))
  self.assertEqual(results.count(True),1);self.assertEqual(self.balance(),2000)
 def test_unnotified_guard_does_not_cancel_accepted_order(self):
  order,_=self.order();db.set_status(order['id'],'accepted')
  with self.assertRaises(ValueError):db.set_status(order['id'],'cancelled',expected_status='new')
  self.assertEqual(self.balance(),2000)
  self.assertEqual(db.get_order(order['id'])['status'],'accepted')

if __name__=='__main__':unittest.main()
