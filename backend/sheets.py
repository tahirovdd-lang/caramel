"""Best-effort Google Sheets mirror. SQLite remains the authoritative database."""
import json, os, logging, asyncio
log=logging.getLogger(__name__)

def sync_user(user):
    sheet_id=os.getenv('GOOGLE_SHEET_ID','')
    creds=os.getenv('GOOGLE_SERVICE_ACCOUNT_JSON','')
    if not sheet_id or not creds:return
    try:
        import gspread
        from google.oauth2.service_account import Credentials
        info=json.loads(creds)
        client=gspread.authorize(Credentials.from_service_account_info(info,scopes=['https://www.googleapis.com/auth/spreadsheets']))
        book=client.open_by_key(sheet_id)
        try:ws=book.worksheet('Clients')
        except gspread.WorksheetNotFound:
            ws=book.add_worksheet(title='Clients',rows=1000,cols=7)
            ws.append_row(['Telegram ID','Username','Name','Phone','Language','Cashback UZS','Created at'])
        values=[str(user['id']),user.get('username') or '',user.get('name') or '',user.get('phone') or '',user.get('lang') or 'ru',user.get('cashback',0),user.get('created_at',0)]
        cell=ws.find(str(user['id']),in_column=1)
        if cell:ws.update(f'A{cell.row}:G{cell.row}',[values])
        else:ws.append_row(values)
    except Exception:log.exception('Google Sheets sync failed; local database remains authoritative')

async def mirror(user):
    if user:await asyncio.to_thread(sync_user,user)
