from pathlib import Path
import re,json,base64,sys,hashlib
src=Path(sys.argv[1]); root=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent
s=src.read_text(encoding='utf-8'); docs=root/'docs'; docs.mkdir(parents=True,exist_ok=True)
def write(path,data):
 p=docs/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data if isinstance(data,bytes) else data.encode('utf-8'))
def rep(a,b):
 global s
 assert a in s,a[:100];s=s.replace(a,b,1)
s=s.replace('v2.23</title>','v2.24</title>').replace('V2.23 ↗','V2.24 ↗');s=re.sub(r'<p><strong>v2\.24 ·[^<]*</strong><br>.*?</p>','',s,count=1);rep('<p><strong>v2.23 ·','<p><strong>v2.24 · 2026-12-05</strong><br>線上資源拆分、OCR 按需載入、Cloudflare 靜態部署；離線版保留完整功能。</p><p><strong>v2.23 ·')
# Online assets extracted from authoritative offline bundle, no third party requests.
b=re.search(r'<script type="application/json" id="paddleBundle">(.*?)</script>',s,re.S);bundle=json.loads(b[1]); rep(b[0],'')
for k in ['wasm','model','dict']:write('assets/v224/ocr/'+{'wasm':'runtime.wasm','model':'recognition.onnx','dict':'dictionary.json'}[k],base64.b64decode(bundle[k]))
# Extract runtime scripts, loaded sequentially only on first scan.
for marker,name in [('var ortWasmThreaded','factory.js'),('ONNX Runtime Web v1.22.0','ort.js')]:
 m=next(m for m in re.finditer(r'<script>(.*?)</script>',s,re.S) if marker in m[1]);write('assets/v224/ocr/'+name,m[1]);rep(m[0],'')
a=re.search(r'<script id="embeddedArtwork" type="application/json">(.*?)</script>',s,re.S);art=json.loads(a[1]); paths={}
for k,v in art.items():
 assert re.fullmatch(r'[\w-]+',k); path='assets/v224/monsters/'+k+'.png';write(path,base64.b64decode(v.split(',',1)[1]));paths[k]='./'+path
rep(a[0],'<script id="embeddedArtwork" type="application/json">'+json.dumps(paths,separators=(',',':'))+'</script>')
rep("script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob: data:; img-src data: blob:","script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src 'self' blob: data:; img-src 'self' data: blob:")
rep("im.decoding='async';im.src=src;","im.decoding='async';im.loading='lazy';im.src=src;")
rep("const paddleBundle=JSON.parse($('paddleBundle').textContent||'{}');\nconst paddleReady=['api','mjs','wasm','model','dict'].every(k=>typeof paddleBundle[k]==='string'&&paddleBundle[k].length>0);", """const paddleReady=true;
const ocrRoot='./assets/v224/ocr/';
function loadRuntime(name){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=ocrRoot+name;script.onload=resolve;script.onerror=()=>{script.remove();reject(Error('無法載入 '+name))};document.head.append(script)})}
async function fetchOCR(name){const response=await fetch(ocrRoot+name);if(!response.ok)throw Error('OCR 資源載入失敗：'+name+' '+response.status);return response;}
async function initOnlineRuntime(){if(!globalThis.__mapleWasmFactory)await loadRuntime('factory.js');if(!globalThis.ort)await loadRuntime('ort.js');}
""")
rep("const dict=JSON.parse(new TextDecoder().decode(paddleBytes(paddleBundle.dict)));","const dict=await (await fetchOCR('dictionary.json')).json();")
rep("paddleProgress('檢查內嵌 Runtime');","paddleProgress('載入 OCR Runtime');await initOnlineRuntime();")
rep("ort.env.wasm.wasmBinary=paddleBytes(paddleBundle.wasm).buffer;\n  const model=paddleBytes(paddleBundle.model);","const [wasm,modelBytes]=await Promise.all([fetchOCR('runtime.wasm').then(r=>r.arrayBuffer()),fetchOCR('recognition.onnx').then(r=>r.arrayBuffer())]);\n  ort.env.wasm.wasmBinary=wasm;const model=new Uint8Array(modelBytes);")
# Artwork editing remains available for session; standalone save requires offline version.
rep('id="saveArt" type="button">儲存內嵌版 HTML','id="saveArt" type="button" disabled title="請使用離線版">儲存內嵌版 HTML（離線版限定）')
s=s.replace('匯入後儲存 HTML。','線上版匯入僅供本次工作階段使用；永久保存請使用離線版。').replace('請儲存內嵌版 HTML。','線上版僅供本次使用。').replace('已內嵌 ${Object.keys(artwork).length}','可用 ${Object.keys(artwork).length}').replace('使用內嵌函式庫，無須外部網路請求','使用同站靜態資源，OCR 首次使用時下載').replace('使用內嵌 PaddleOCR','使用按需載入 PaddleOCR').replace('OFFLINE</span>','ONLINE</span>').replace('儲存內嵌版 HTML 後不需要額外圖片資料夾。','線上版不提供內嵌 HTML 匯出；請使用離線版保存圖片。')
# Externalize app JS and styles; retain inline JSON artwork manifest.
for i,m in enumerate(list(re.finditer(r'<script>(.*?)</script>',s,re.S))):
 path=f'assets/v224/app-{i}.js';write(path,m[1]);rep(m[0],f'<script src="./{path}"></script>')
styles=list(re.finditer(r'<style>(.*?)</style>',s,re.S));write('assets/v224/app.css','\n'.join(m[1] for m in styles));rep(styles[0][0],'<link rel="stylesheet" href="./assets/v224/app.css">');
for m in styles[1:]:rep(m[0],'')
rep("style-src 'unsafe-inline'","style-src 'self' 'unsafe-inline'")
write('index.html',s);write('.nojekyll','');write('_headers','/assets/v224/*\n  Cache-Control: public, max-age=86400\n/index.html\n  Cache-Control: no-cache\n/\n  Cache-Control: no-cache\n')
(root/'wrangler.jsonc').write_text(json.dumps({'name':'mapleexp','compatibility_date':'2026-12-05','assets':{'directory':'./docs'}},indent=2)+'\n')
files=[p for p in docs.rglob('*') if p.is_file()];assert max(p.stat().st_size for p in files)<25*1024**2;print(len(files),'files',sum(p.stat().st_size for p in files),'bytes', 'index', (docs/'index.html').stat().st_size,'largest',max(p.stat().st_size for p in files))
