from pathlib import Path
import mimetypes, sys, re
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'docs'
fixture=Path(sys.argv[1]) if len(sys.argv)>1 else None
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900});page.set_default_timeout(15000);errors=[];req=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:req.append(r.url))
 def route(r):
  path=urlsplit(r.request.url).path
  if path=='/api/account/me':return r.fulfill(json={'user':None})
  if path.startswith('/api/'):return r.fulfill(json={})
  f=root/(unquote(path).lstrip('/') or 'index.html')
  if not f.is_file():return r.fulfill(status=404,body='not found')
  return r.fulfill(path=str(f),headers={'Access-Control-Allow-Origin':'*'},content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
 page.route('https://maple-test.invalid/**',route)
 from bs4 import BeautifulSoup
 soup=BeautifulSoup((root/'index.html').read_text(),'html.parser');soup.find('meta',attrs={'http-equiv':'Content-Security-Policy'}).decompose()
 for tag in soup.find_all('link',rel='stylesheet'):
  css=soup.new_tag('style');css.string=(root/tag['href']).read_text();tag.replace_with(css)
 for tag in soup.find_all('script',src=True):
  tag.string=(root/tag['src']).read_text();del tag['src']
 inject=soup.new_tag('script');inject.string="const mem=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}});";soup.head.insert(0,inject);soup.head.insert(0,soup.new_tag('base',href='https://maple-test.invalid/'))
 page.set_content(str(soup),wait_until='domcontentloaded');assert page.evaluate('results.map(r=>r.total)')==[239,242,244]; assert not any('/ocr/' in u for u in req)
 page.click('#scanOpen')
 assert page.locator('#scanDialog').is_visible();assert not any('/ocr/' in u for u in req)
 if fixture:
  page.locator('#scanFile').set_input_files(str(fixture));page.wait_for_function("document.getElementById('scanStatus').textContent.includes('請核對截圖')",timeout=90000)
  rows=page.evaluate('scanRowsData.map(r=>({lv:r.lv,job:r.job,rowState:r.rowState}))');print(rows); assert [int(r['lv']) for r in rows]==[97,106,116];assert [r['job'] for r in rows]==['遊俠','暗殺者','祭司']; assert '排除灰色候選 1 人' in page.locator('#scanStatus').inner_text();page.click('#scanImport');assert page.evaluate('members.map(r=>r.lv)')==[97,106,116];assert page.evaluate('results.map(r=>r.total)')==[241,244,244]
  downloads=sum('/ocr/' in u for u in req);page.click('#scanOpen');page.locator('#scanFile').set_input_files(str(fixture));page.wait_for_function("document.getElementById('scanStatus').textContent.includes('請核對截圖')",timeout=90000);assert sum('/ocr/' in u for u in req)==downloads
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#scanDialog').is_visible();print('mobile dialog dimensions',page.locator('#scanDialog').bounding_box());assert not errors,errors; print('PASS baseline, lazy loading, mobile scanner'+(', actual OCR and model reuse' if fixture else '')); b.close()
