from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'docs'
def inline(name):
 s=BeautifulSoup((root/name).read_text(),'html.parser')
 for tag in s.find_all('meta',attrs={'http-equiv':'Content-Security-Policy'}):tag.decompose()
 for tag in s.find_all('link',rel='stylesheet'):
  css=s.new_tag('style');css.string=(root/tag['href'].lstrip('/')).read_text();tag.replace_with(css)
 for tag in s.find_all('script',src=True):
  tag.string=(root/tag['src'].lstrip('/')).read_text();del tag['src']
 tag=s.new_tag('script');tag.string="if(!crypto.randomUUID)crypto.randomUUID=()=> 'test-'+Math.random().toString(36).slice(2);const mem=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}});";s.head.insert(0,tag)
 s.head.insert(0,s.new_tag('base',href='https://maple-test.invalid/'))
 return str(s)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1440,390):
  page=b.new_page(viewport={'width':width,'height':900});errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
  page.set_content(inline('index.html'),wait_until='domcontentloaded');assert page.evaluate('results.map(r=>r.total)')==[239,242,244]
  page.click('#quickParty27');page.click('#saveConfirm');assert page.get_by_text('紀錄已儲存',exact=True).is_visible(),(page.locator('#saveStatus').inner_text(),errs)
  page.locator('[data-page27=party]').click();page.wait_for_selector('#recordList article');assert page.locator('#recordList article').count()==1
  page.locator('[data-page27=calc]').click();assert page.evaluate('results.map(r=>r.total)')==[239,242,244]
  page.click('#register27');assert page.locator('#authDialog27').is_visible();page.click('#authClose27');assert not errs,errs
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.evaluate("Array.from(document.querySelectorAll('*')).filter(e=>e.getBoundingClientRect().right>innerWidth+5).slice(0,25).map(e=>[e.tagName,e.id,e.className,e.getBoundingClientRect().right])")
  page.close();print('PASS public',width)
  page=b.new_page(viewport={'width':width,'height':900});errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
  page.route('https://maple-test.invalid/**',lambda r:r.fulfill(json={}))
  # Mock only API responses; leave production JS unchanged.
  html=BeautifulSoup(inline('admin/index.html'),'html.parser');mock=html.new_tag('script');mock.string="""window.fetch=async(path)=>{let d={};if(path.includes('identity'))d={admin:true,name:'CodeEng541'};else if(path.includes('dashboard'))d={accounts:{total:0,recent:0},records:{total:0,parties:0,trials:0},feedback:{total:0,public:0,hidden:0,pending:0,replied:0},sessions:0,legacy:0,days:[],databaseBytes:100,asOf:1796550000};else if(path.includes('feedback'))d={posts:[],page:1,hasNext:false};else if(path.includes('accounts'))d={accounts:[],hasNext:false};return new Response(JSON.stringify(d),{status:200,headers:{'Content-Type':'application/json'}})};""";html.head.append(mock)
  page.set_content(str(html),wait_until='domcontentloaded');page.wait_for_selector('#metrics .metric');page.locator('[data-page=feedback]').click();page.wait_for_function("document.getElementById('posts').textContent.includes('沒有符合條件')");page.locator('[data-page=accounts]').click();page.wait_for_function("document.getElementById('account-list').textContent.includes('沒有符合條件')");assert not errs,errs;page.close();print('PASS admin',width)
 b.close()
