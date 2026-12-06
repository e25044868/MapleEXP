from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]/'docs'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [1440,390]:
  page=b.new_page(viewport={'width':width,'height':900}); errors=[]; calls=[];page.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   from urllib.parse import urlparse
   path=urlparse(r.request.url).path
   if path.startswith('/api/'):
    calls.append(path)
    d={'admin':True,'name':'CodeEng541'} if path.endswith('identity') else {'accounts':{'total':0,'recent':0},'records':{'total':0,'parties':0,'trials':0},'feedback':{'total':1,'public':1,'hidden':0,'pending':1,'replied':1},'sessions':0,'legacy':0,'days':[],'databaseBytes':102000,'asOf':1796550000} if path.endswith('dashboard') else {'posts':[{'id':'1','title':'經驗公式問題','body':'三人組隊實測結果','nickname':'測試玩家','category':'公式問題','status':'待確認','published':1,'reply':'感謝回報','ts':1796550000,'snapshot':'{}'}],'page':1,'hasNext':True} if path.endswith('feedback') else {'accounts':[],'hasNext':False} if path.endswith('accounts') else {'status':'not_configured'}
    r.fulfill(json=d);return
   f=root/('admin/index.html' if path=='/admin/' else path.lstrip('/'));r.fulfill(path=str(f)) if f.is_file() else r.fulfill(status=404,body='')
  page.route('https://maple.test/**',route);page.goto('https://maple.test/admin/');page.wait_for_selector('#metrics .metric');assert not any(x.endswith('/feedback') or x.endswith('/analytics') for x in calls)
  page.get_by_role('button',name='留言管理',exact=True).click();page.wait_for_selector('#posts article');assert page.get_by_text('感謝回報',exact=False).is_visible();page.get_by_role('button',name='選取本頁').click();assert page.locator('#posts input[type=checkbox]').is_checked();page.get_by_role('button',name='編輯回覆').click();assert page.locator('#posts textarea').is_visible();assert not errors,errors
  if width==1440:page.screenshot(path='/mnt/data/MapleEXP_v2.31_admin_preview.png',full_page=True)
  page.get_by_role('button',name='玩家帳號',exact=True).click();page.wait_for_function("document.getElementById('account-status').textContent.includes('第 1 頁')");assert not errors,errors;page.close();print('PASS browser',width)
 b.close()
