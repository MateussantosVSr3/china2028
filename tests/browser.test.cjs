'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const executable=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>p&&fs.existsSync(p));
test('navegador real · migração, páginas, formulários, foco, backup, celular e offline',{skip:!executable,timeout:100000},async()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'china2028-qa-')),errors=[];
 const proc=spawn(executable,['--headless=new',...(process.env.MISSION_QA_ISOLATED==='1'?['--no-sandbox']:[]),'--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let ws,server,cdp;
 try{
 const portFile=path.join(profile,'DevToolsActivePort');
 for(let i=0;i<100&&!fs.existsSync(portFile);i++)await sleep(100);
 assert.ok(fs.existsSync(portFile),'O navegador deve abrir o canal de teste.');
 const port=fs.readFileSync(portFile,'utf8').split(/\r?\n/)[0],targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();ws=new WebSocket(targets.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 let id=0;const pending=new Map();ws.onmessage=e=>{const msg=JSON.parse(e.data);if(pending.has(msg.id)){const {resolve,reject}=pending.get(msg.id);pending.delete(msg.id);if(msg.error)reject(Error(msg.error.message));else resolve(msg.result)}else if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);else if(msg.method==='Runtime.consoleAPICalled'&&msg.params.type==='error')errors.push(msg.params.args.map(x=>x.value).join(' '))};
 cdp=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}))});
 const js=async(expression)=>{const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 const ready=async()=>{for(let i=0;i<100;i++){try{if(await js("document.readyState==='complete' && !!document.querySelector('#main h1') && typeof S!=='undefined' && !!S"))return}catch{}await sleep(55)}throw Error('Aplicação não iniciou.')};
 const load=async(url)=>{await cdp('Page.navigate',{url});await ready()};
 await cdp('Runtime.enable');await cdp('Page.enable');
 const html=pathToFileURL(path.join(root,'index.html')).href;await load(html);
 await js(`localStorage.removeItem(KEY);localStorage.setItem(OLD_KEY,JSON.stringify({checks:{'doc-0':true},sessions:[{id:'old-session',date:today(),skill:'Reading',minutes:20}],universities:[{id:'old-u',name:'Original',status:'A pesquisar'}],letters:[{id:'old-letter',name:'Carta preservada',text:'Texto original',type:'Motivação'}],goal:930}));location.reload()`);await sleep(200);await ready();
 assert.equal(await js("S.goal"),930);assert.equal(await js("S.checks['doc-0']"),true);
 const old=await js('localStorage.getItem(OLD_KEY)');
 for(const page of await js('pages')){assert.equal(await js('go('+JSON.stringify(page)+');document.querySelector("main h1").textContent'),page)}
 await js(`go('Dashboard');[...document.querySelectorAll('.page-head button')].find(b=>b.textContent==='Outras tarefas').click();UI.postWeek='2026-12-21';render()`);
 assert.equal(await js("document.querySelectorAll('main .task-line').length"),18);
 await js(`document.querySelector('main .task-line input').click();[...document.querySelectorAll('main button')].find(b=>b.textContent==='Próxima').click()`);
 assert.equal(await js("document.querySelectorAll('main .task-line').length"),17);
 assert.equal(await js("document.querySelector('main .task-line input').checked"),false);
 await js(`document.querySelector('.page-head .primary').click();$('edit-form').elements.name.value='Lançamento especial';$('edit-form').requestSubmit();editRecord('posts',S.posts.at(-1).id);$('edit-form').elements.time.value='16:30';$('edit-form').requestSubmit();location.reload()`);await sleep(150);await ready();
 assert.equal(await js("S.posts.at(-1).time"),'16:30');
 assert.equal(await js("S.tasks.some(t=>t.name==='Lançamento especial')"),false);
 await js(`go('Meu Dia');editRecord('tasks',null,{date:today()});const form=document.querySelector('#edit-form');form.elements.name.value='Entrega teste';form.elements.category.value='FIAP';form.elements.minutes.value='30';form.requestSubmit()`);
 assert.equal(await js("S.tasks.at(-1).name"),'Entrega teste');
 await js(`const input=[...document.querySelectorAll('main input[type=checkbox]')].find(x=>x.getAttribute('aria-label')==='Entrega teste');input.click();location.reload()`);await sleep(150);await ready();
 assert.equal(await js('S.checks[taskKey(S.tasks.at(-1),today())]'),true);
 await js("startFocus(agenda(S,today())[0]);$('dialog').querySelector('.tools button').click()");assert.equal(await js('S.focus.started'),null);await js("focusDialog();$('dialog').querySelector('.tools button').click()");await sleep(1100);await js("$('dialog').querySelector('.primary').click()");assert.equal(await js('S.sessions.length'),2);
 await js(`go('Semana');document.querySelector('main button.primary:not(.page-head button)').click();const before=JSON.stringify(S.plans);render();`);assert.equal(await js('before===JSON.stringify(S.plans)'),true);
 await js(`go('Vocabulário');editRecord('vocab');const f=$('edit-form');f.elements.word.value='ledger';f.elements.meaning.value='livro-razão';f.requestSubmit();go('Flashcards');document.querySelector('main .panel button.primary').click();document.querySelector('main .panel button.primary').click()`);assert.equal(await js('S.vocab[0].history[0].right'),true);
 await js("go('Writing Studio','old-letter')");await js(`$('editor').innerText='Meu plano de estudos.';$('editor').dispatchEvent(new Event('input'));document.querySelector('main [contenteditable]').blur()`);assert.equal(await js("S.letters[0].text"),'Meu plano de estudos.');assert.equal(await js("S.letters[0].versions[0].text"),'Texto original');
 await js(`go('Backup');const exported=JSON.stringify(S);change(s=>{s.goal=1});restoreFile(new File([exported],'copia.json',{type:'application/json'}))`);await js("$('dialog').querySelector('.primary').click()");assert.equal(await js('S.goal'),930);assert.equal(await js('localStorage.getItem(OLD_KEY)'),old);
 await js("document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}));$('query').value='ledger';$('query').dispatchEvent(new Event('input'))");assert.match(await js("$('results').innerText"),/ledger/);await js("$('dialog').close()");
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 for(const page of await js('pages')){const width=await js('go('+JSON.stringify(page)+');document.documentElement.scrollWidth');assert.ok(width<=391,page+' overflow '+width)}
 await js("go('Dashboard');document.querySelector('.mobile-menu').click()");assert.equal(await js("document.body.classList.contains('menu-open')"),true);await js("mobileMenu()");
 const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg'};
 server=http.createServer((req,res)=>{const route=req.url.split('?')[0].slice(1)||'index.html';if(!require('../deploy/server.cjs').assets.includes(route)){res.writeHead(404);res.end();return}res.setHeader('Content-Type',types[path.extname(route)]);fs.createReadStream(path.join(root,route)).pipe(res)});
 await new Promise((res,rej)=>{server.once('error',rej);server.listen(0,'127.0.0.1',res)});await load('http://127.0.0.1:'+server.address().port+'/index.html');
 await js("navigator.serviceWorker.ready.then(()=>true)");for(let i=0;i<30&&!await js('Boolean(navigator.serviceWorker.controller)');i++)await sleep(100);
 assert.equal(await js('Boolean(navigator.serviceWorker.controller)'),true);
 await cdp('Network.enable');await cdp('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 await cdp('Page.reload');await sleep(200);await ready();assert.equal(await js('page'),'Dashboard');
 assert.deepEqual(errors,[]);
 }finally{if(cdp&&ws?.readyState===1){try{await Promise.race([cdp('Browser.close'),sleep(500)])}catch{}}if(ws)ws.close();proc.kill();if(server){server.closeAllConnections();server.close()}await sleep(180);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100})}catch{}}
});
