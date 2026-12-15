"""Optional Google Sheets reporting. SQLite is authoritative; never expose credentials in GitHub."""
import asyncio
import json
import logging
import os
from datetime import datetime, timezone
import db

log = logging.getLogger(__name__)
_SYNC_LOCK = asyncio.Lock()

def _safe(value):
    """Prevent user-controlled names/phones from becoming spreadsheet formulas."""
    value = '' if value is None else str(value)
    return "'" + value if value.lstrip().startswith(('=', '+', '-', '@')) else value

def _date(ts):
    return datetime.fromtimestamp(int(ts), timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC') if ts else ''

def _worksheet(book, title, headers):
    import gspread
    try:
        ws = book.worksheet(title)
    except gspread.WorksheetNotFound:
        ws = book.add_worksheet(title=title, rows=1000, cols=len(headers))
    if ws.col_count < len(headers):
        ws.add_cols(len(headers)-ws.col_count)
    ws.update(range_name='A1', values=[headers], value_input_option='RAW')
    return ws

def _replace(book, title, headers, rows):
    ws = _worksheet(book, title, headers)
    ws.clear()
    if ws.col_count < len(headers):
        ws.add_cols(len(headers)-ws.col_count)
    ws.update(range_name='A1', values=[headers] + rows, value_input_option='RAW')

def sync_all():
    sheet_id = os.getenv('GOOGLE_SHEET_ID', '').strip()
    credentials = os.getenv('GOOGLE_SERVICE_ACCOUNT_JSON', '').strip()
    if not sheet_id or not credentials:
        return False
    import gspread
    from google.oauth2.service_account import Credentials
    info = json.loads(credentials)
    client = gspread.authorize(Credentials.from_service_account_info(
        info, scopes=['https://www.googleapis.com/auth/spreadsheets']))
    book = client.open_by_key(sheet_id)
    with db.conn() as c:
        users = [dict(r) for r in c.execute('SELECT * FROM users ORDER BY created_at DESC, id DESC')]
        orders = [dict(r) for r in c.execute('SELECT * FROM orders ORDER BY id DESC')]
        ledger = [dict(r) for r in c.execute("SELECT 'earn-'||id AS entry_id,user_id,order_id,amount,created_at,'earn' AS kind FROM ledger UNION ALL SELECT 'event-'||id,user_id,order_id,amount,created_at,CASE WHEN kind IN ('spend','refund') THEN kind ELSE 'adjustment' END FROM loyalty_events ORDER BY created_at DESC")] 
    awards = {r['order_id']: r['amount'] for r in ledger if r['kind']=='earn'}
    by_user = {u['id']: u for u in users}
    client_rows = [[str(u['id']), _safe(u['name']), _safe(u['username']),
                    _safe(u['phone']), u['lang'], u['cashback'], _date(u['created_at'])]
                   for u in users]
    order_rows = []
    for o in orders:
        u = by_user.get(o['user_id'], {})
        items = json.loads(o['items'])
        products = '; '.join(f"{i['name']} x{i['qty']} ({i['price']} UZS)" for i in items)
        order_rows.append([o['id'], str(o['user_id']), _safe(u.get('name')),
                           _safe(u.get('username')), _safe(o['phone']),
                           db.BRANCHES.get(o['branch'], o['branch']), _safe(products),
                           o['total'], o['status'], _safe(o['comment']),
                           _date(o['created_at']), awards.get(o['id'],0), o['cashback_used'], o['total']-o['cashback_used']])
    cashback_rows = [[r['entry_id'], str(r['user_id']), _safe(by_user.get(r['user_id'], {}).get('name')),
                      r['order_id'] or '', r['amount'], _date(r['created_at']), r['kind']]
                     for r in ledger]
    # Each run rebuilds reports from SQLite, so retries do not create duplicate orders or bonuses.
    _replace(book, 'Clients', ['Telegram ID', 'Name', 'Username', 'Phone', 'Language', 'Cashback UZS', 'Registered UTC'], client_rows)
    _replace(book, 'Orders', ['Order ID', 'Telegram ID', 'Name', 'Username', 'Phone', 'Branch', 'Items', 'Total UZS', 'Status', 'Comment', 'Created UTC', 'Cashback awarded UZS', 'Cashback used UZS', 'Payable UZS'], order_rows)
    _replace(book, 'Cashback', ['Entry ID', 'Telegram ID', 'Name', 'Order ID', 'Amount UZS', 'Created UTC', 'Type'], cashback_rows)
    return True

async def mirror(user=None):
    """Refresh all reports; safe to call from existing user/order/status hooks."""
    if not os.getenv('GOOGLE_SHEET_ID') or not os.getenv('GOOGLE_SERVICE_ACCOUNT_JSON'):
        return
    async with _SYNC_LOCK:
        try:
            await asyncio.to_thread(sync_all)
        except Exception:
            log.exception('Google Sheets sync failed; SQLite data is intact')

async def periodic_sync(interval=900):
    while True:
        await asyncio.sleep(interval)
        await mirror()

