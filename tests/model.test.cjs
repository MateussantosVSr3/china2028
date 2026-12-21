'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context=vm.createContext({crypto:require('node:crypto').webcrypto,structuredClone,TextEncoder,URL});
const root=path.resolve(__dirname,'..');
for(const f of ['legacy','catalog','forms','model','strategy','dashboard','management'])vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),context);
const run=code=>vm.runInContext(code,context);
test('migração v1 preserva todos os IDs, textos, checks, notas e campos desconhecidos',()=>{
 const result=run(`(()=>{const original={checks:{'doc-0':true,'r-2026-12-0':true,'w-2026-12-07-2':true},sessions:[{id:'s',date:'2026-12-07',minutes:'30'}],universities:[{id:'u',name:'Minha escolha',status:'Elegível'}],scores:[{id:'nota',score:100}],letters:[{id:'c',text:'Versão original'}],notes:{pessoal:'material'},extra:'antigo',goal:900};const a=migrate(original),b=migrate(JSON.parse(JSON.stringify(a)));return [a.universities[0].id,a.universities.length,b.universities.length,b.letters[0].text,b.scores[0].legacyScale,b.extra,b.goal,readyDocs(b),b.checks['r-2026-12-0'],b.notes.pessoal,studied(b),JSON.stringify(a)===JSON.stringify(b)]})()`);
 assert.deepEqual([...result],['u',8,8,'Versão original',true,'antigo',900,1,true,'material',30,true]);
});
test('datas locais, fim de mês, ano bissexto e recorrência',()=>{
 assert.equal(run("delta('2027-12-31','2028-01-01')"),1);assert.equal(run("monday('2027-01-03')"),'2026-12-28');
 assert.equal(run("offset('2028-02-28',1)"),'2028-02-29');assert.equal(run("isDate('2027-02-29')"),false);
 assert.equal(run("occurs({date:'2026-12-07',repeat:'Semanal'},'2026-12-14')"),true);
 assert.equal(run("occurs({date:'2026-12-31',repeat:'Mensal'},'2027-02-28')"),false);
});
test('planejamento respeita capacidade, prioridade e prazo e não duplica tarefas',()=>{
 const result=run(`(()=>{const s=defaults(),w='2026-12-07';s.availability=[130,120,120,120,120,120,120];s.weeklyItems=[{id:'a',name:'Baixa',minutes:10,priority:'Baixa',weekday:'Seg'},{id:'b',name:'Alta',minutes:10,priority:'Alta',weekday:'Seg'}];const p=distribute(s,w);s.plans[w]=p;const rows=agenda(s,w);return [p.b,p.a,JSON.stringify(rows)===JSON.stringify(agenda(s,w)),new Set(rows.map(o=>o.key)).size===rows.length,weeklyGoal(s)]})()`);
 assert.deepEqual([...result],['2026-12-07',undefined,true,true,840]);
});
test('compatibilidade exclui critérios desconhecidos e pesos zero',()=>{
 assert.equal(run('compatibility(defaults(),{}).score'),null);
 assert.equal(run("compatibility(defaults(),{fit0:'Atende',fit1:'Parcial'}).score"),75);
});
test('revisão espaçada, orçamento e progresso dependem de registros',()=>{
 assert.equal(run("reviewWord({streak:3},false,'2026-12-07').next"),'2026-12-08');
 assert.equal(run("reviewWord({streak:2},true,'2026-12-07').history.length"),1);
 assert.equal(run("balance({money:[{date:'2026-12-01',type:'Aporte',amount:'800'},{date:'2026-12-02',type:'Despesa',amount:50}]})"),750);
 assert.equal(run('progress(defaults())'),0);
});
test('dependências cíclicas e backups inválidos são rejeitados',()=>{
 assert.throws(()=>run("dependencyChain([{id:'a',depends:'b'},{id:'b',depends:'a'}],'a')"));
 for(const bad of ['{}','{...defaults(),version:99}','{...defaults(),sessions:[null]}','{...defaults(),departure:"x"}','{...defaults(),routine:[]}'])assert.throws(()=>run('validBackup('+bad+')'));
});
test('ICS exporta data local, fim exclusivo, UID estável e texto escapado',()=>{
 const output=run("icsText([{id:'a',date:'2028-02-29',name:'Prazo, teste',category:'CSC'}])");
 assert.match(output,/DTSTART;VALUE=DATE:20280229/);assert.match(output,/DTEND;VALUE=DATE:20280301/);assert.ok(output.includes('Prazo\\, teste'));assert.ok(output.includes('UID:a@china2028.local'));
});
test('origem HTTP protege todas as rotas e serve apenas os recursos da aplicação',async()=>{
 const {createServer,assets}=require('../deploy/server.cjs'),password=require('node:crypto').randomBytes(24).toString('hex'),server=createServer(password);
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 try{const url='http://127.0.0.1:'+server.address().port,headers={Authorization:'Basic '+Buffer.from('mission:'+password).toString('base64')};
 for(const route of ['/','/js/model.js','/assets/shanghai.jpg'])assert.equal((await fetch(url+route)).status,401);
 for(const file of assets)assert.equal((await fetch(url+'/'+file,{headers})).status,200,file);
 for(const route of ['/deploy/server.cjs','/.runtime/mission.dpapi','/README.txt'])assert.equal((await fetch(url+route,{headers})).status,404);
 }finally{await new Promise(r=>server.close(r))}
});