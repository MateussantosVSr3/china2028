'use strict';
const KEY='china2028-v2', OLD_KEY='china2028-v1';
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>localDate(new Date());
const asDate=d=>new Date(d+'T12:00:00');
const isDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&localDate(asDate(d))===d;
const offset=(d,n)=>{const x=asDate(d);x.setDate(x.getDate()+n);return localDate(x)};
const delta=(a,b)=>Math.round((Date.parse(b+'T12:00Z')-Date.parse(a+'T12:00Z'))/86400000);
const weekday=d=>(asDate(d).getDay()+6)%7;
const monday=d=>offset(d,-weekday(d));
const days=(d,n)=>Array.from({length:n},(_,i)=>offset(d,i));
const sum=(a,f)=>a.reduce((v,x)=>v+(Number(f(x))||0),0);
const percent=(n,total)=>total?Math.min(100,Math.round(n*100/total)):0;
const between=(d,a,b)=>d>=a&&d<=b;
const rowNames=(names,prefix)=>names.map((name,i)=>({id:prefix+i,name}));
function initialPosts(){
 const rows=[];
 function post(day,time,name,brand='Nottewear',channel='Instagram',repeat='Semanal'){
  rows.push({id:'post-'+rows.length,brand,channel,name,time,repeat,date:offset('2026-12-21',day)});
 }
 const stories=['Produto da semana','Stories da loja','Enquete de looks','Stories da loja','Divulgação de produtos','Stories da loja','Stories da loja'];
 stories.forEach((name,day)=>{
  post(day,'12:00',name.startsWith('Stories')?name:'Stories · '+name);
  if([1,3,6].includes(day))post(day,'18:00','Stories da loja');
 });
 post(0,'19:00','Foto de produto no feed');
 post(2,'19:00','Reel da Nottewear');
 post(4,'19:00','Carrossel de looks');
 post(5,'18:00','Reel da Nottewear');
 for(const day of [1,3,5])post(day,day===5?'21:00':'20:00','Shorts, Reels e TikTok de terror','Studio Horror','YouTube · Instagram · TikTok');
 post(6,'20:00','Vídeo longo de terror','Studio Horror','YouTube','Quinzenal');
 return rows;
}
function postOccurs(post,date){
 const elapsed=delta(post.date,date);
 return elapsed===0||elapsed>0&&(post.repeat==='Semanal'&&elapsed%7===0||post.repeat==='Quinzenal'&&elapsed%14===0);
}
const defaults=()=>{
 const base=Object.fromEntries(Object.keys(forms).map(k=>[k,[]]));
 const routine=weekdays.map((_,i)=>[['Fluency Academy',60,'Fluency'],[weeklySkills[i],30,skills.includes(weeklySkills[i])?weeklySkills[i]:i===4?'Grammar':'TOEFL'],[i===5?'Correção de erros':i===6?'Inglês leve':'Vocabulário',15,'Vocabulary'],[i===6?'Planejamento da semana':'Conversação',15,'Speaking']]);
 return {...base,version:2,checks:{},checkDates:{},notes:{},journal:{},focus:null,plans:{},awards:{},favorites:[],collapsed:[],compact:false,theme:'dark',
  date:today(),exam:'2027-09-15',departure:'2028-09-01',graduation:'2027-11-30',fiapCutoff:'2027-11-01',goal:800,target:10000,
  title:'CHINA 2028',objective:'Chinese Government Scholarship · Business & Management',level:'',desired:'C1',band:5,skillTargets:[5,5,5,5],recommendGoal:3,
  routineHistory:[],availability:[180,180,180,180,180,210,180],routine,weights:criteria.map(()=>1),conservative:70,optimistic:120,planStart:'2026-12-21',planStartUpdated:true,planEnd:'2028-12-31',
  universities:rowNames(universityNames,'uni-').map(o=>({...o,status:'A pesquisar'})),docs:rowNames(docnames,'doc-'),okrs:rowNames(okrNames,'okr-'),risks:rowNames(riskNames,'risk-'),
  milestones:roadmap.flatMap(([month,names])=>names.split(';').map((name,i)=>({id:'r-'+month+'-'+i,name,start:month+'-01',date:offset(month+'-28',new Date(+month.slice(0,4),+month.slice(5),0).getDate()-28),certainty:'Estimado',category:/FIAP|professor|TCC|histórico/i.test(name)?'FIAP':/inglês|TOEFL|Fluency/i.test(name)?'Inglês':'CSC'}))),
  weeklyItems:[...weekly,'Revisar documentos pendentes','Manter contato com professores'].map((name,i)=>({name,id:String(i),category:['Inglês','Inglês','Universidades','CSC','FIAP','Carreira','Finanças','Documentos','FIAP'][i],minutes:20,priority:'Normal',weekday:'Dom'})),
  posts:initialPosts(),
  postGoals:[
   ['YouTube','Shorts de terror','3 por semana'],['YouTube','Vídeos longos de terror','1 a cada 15 dias'],
   ['Instagram Studio Horror','Reels','3 por semana'],['TikTok Studio Horror','Vídeos curtos','3 por semana'],
   ['Instagram Nottewear','Stories','2 a 3 por dia'],['Instagram Nottewear','Reels','2 por semana'],
   ['Instagram Nottewear','Fotos e carrosséis','2 por semana']
  ].map(([channel,name,frequency],i)=>({id:'post-goal-'+i,channel,name,frequency})),
  academic:[
   ['Organizar certificados e portfólio','Certificado','2027-08-31'],['Confirmar contatos institucionais após a formatura','Networking','2027-10-15'],
   ['Conferir acesso ao histórico e à declaração de conclusão','Documento acadêmico','2027-10-29'],['Revisar pendências acadêmicas e entrega do TCC','TCC','2027-10-29']
  ].map(([name,kind,date],i)=>({id:'fiap-plan-'+i,name,kind,date,status:'Planejado',note:'Sugestão de planejamento pessoal. Ajuste à agenda da FIAP.'})),
  phases:phaseData.map(([name,start,date],i)=>({id:'phase-'+i,name,start,date})),materials:materialData.map(([name,link],i)=>({id:'material-'+i,name,link})),
  cities:rowNames(cityNames,'city-'),guides:[...Object.entries(topics).map(([name,note],i)=>({id:'topic-'+i,name,note,section:'China Explorer',source:'Guia de vida na China · leitura complementar',link:official.china,verified:'2026-12-07',status:'Roteiro de pesquisa'})),...cscTopics.map(([name,note],i)=>({id:'csc-topic-'+i,name,note,section:'Enciclopédia CSC',source:[2,8].includes(i)?'Beijing Normal University':'Beijing Language and Culture University',link:[2,8].includes(i)?official.b:official.a,year:[2,8].includes(i)?'':'2027',verified:'2026-12-07',status:'Histórico'}))]
 };
};
function validRoutine(routine){
 if(!Array.isArray(routine)||routine.length!==7)return false;
 return routine.every(day=>Array.isArray(day)&&day.length===4&&day.every(t=>Array.isArray(t)&&typeof t[0]==='string'&&Number.isFinite(+t[1])&&+t[1]>=0));
}
function validBackup(x){
 if(!x||typeof x!=='object'||![undefined,1,2].includes(x.version)||!x.checks||Array.isArray(x.checks)||typeof x.checks!=='object'||!Array.isArray(x.sessions)||!Array.isArray(x.universities))throw Error('Formato de backup incompatível.');
 for(const k of Object.keys(forms)){
  if(x[k]!==undefined&&(!Array.isArray(x[k])||x[k].some(o=>!o||typeof o!=='object'||typeof o.id!=='string')||new Set(x[k].map(o=>o.id)).size!==x[k].length))throw Error('Coleção inválida: '+k);
 }
 for(const k of ['exam','departure','graduation','planStart','planEnd','fiapCutoff'])if(x[k]!==undefined&&!isDate(x[k]))throw Error('Data inválida: '+k);
 for(const k of ['plans','journal','notes','checkDates','awards'])if(x[k]!==undefined&&(!x[k]||typeof x[k]!=='object'||Array.isArray(x[k])))throw Error('Registro inválido: '+k);
 if(x.routine!==undefined&&!validRoutine(x.routine))throw Error('Rotina inválida.');
 for(const [k,n] of [['availability',7],['weights',10],['skillTargets',4]])if(x[k]!==undefined&&(!Array.isArray(x[k])||x[k].length!==n||x[k].some(v=>!Number.isFinite(+v)||+v<0)))throw Error('Preferência inválida: '+k);
 for(const k of ['favorites','collapsed'])if(x[k]!==undefined&&(!Array.isArray(x[k])||x[k].some(v=>typeof v!=='string')))throw Error('Navegação inválida.');
 for(const k of ['plans','journal'])if(Object.values(x[k]||{}).some(v=>!v||typeof v!=='object'||Array.isArray(v)))throw Error('Planejamento inválido.');
 for(const k of ['letters','vocab','risks','practices'])if((x[k]||[]).some(r=>['versions','history'].some(f=>r[f]!==undefined&&(!Array.isArray(r[f])||r[f].some(h=>!h||typeof h!=='object')))))throw Error('Histórico inválido.');
 if(x.routineHistory!==undefined&&(!Array.isArray(x.routineHistory)||x.routineHistory.some(r=>!r||!isDate(r.until)||!validRoutine(r.routine))))throw Error('Histórico da rotina inválido.');
 for(const r of x.milestones||[]){if(!isDate(r.date)||!isDate(r.start))throw Error('Marco sem datas válidas.');dependencyChain(x.milestones,r.id)}
 for(const [k,fields] of [['money',['date']],['sessions',['date']],['tasks',['date']],['phases',['date','start']]])for(const o of x[k]||[])for(const field of fields)if(!isDate(o[field]))throw Error('Data inválida em '+k+'.');
 return x;
}
function migrate(input){
 const seed=defaults();
 if(!input)return seed;
 validBackup(input);
 const state={...seed,...input,version:2};
 if(!input.planStartUpdated&&input.planStart==='2026-12-01'&&state.planEnd>=seed.planStart)state.planStart=seed.planStart;
 if(input.version!==2){
  const extra=seed.universities.slice(unis.length).filter(u=>!state.universities.some(o=>o.name===u.name));
  state.universities=[...state.universities,...extra.map(x=>({...x,id:uid()}))];
  state.risks=[...(input.risks||[]),...seed.risks.filter(r=>!(input.risks||[]).some(o=>o.name===r.name)).map(o=>({...o,id:uid()}))];
  state.scores=state.scores.map(o=>({...o,legacyScale:true}));
 }
 return state;
}
function occurs(t,d){
 if(!isDate(t.date)||d<t.date)return false;
 if(t.repeat==='Diária')return true;
 if(t.repeat==='Semanal')return weekday(t.date)===weekday(d);
 if(t.repeat==='Mensal')return t.date.slice(8)===d.slice(8);
 return t.date===d;
}
const taskKey=(t,d)=>'custom-'+t.id+'-'+(!t.repeat||t.repeat==='Única'?t.date:d);
const routineFor=(s,d)=>{
 const history=(s.routineHistory||[]).find(entry=>d<entry.until);
 return (history?.routine||s.routine)[weekday(d)];
};
function distribute(s,start,from=start){
 const loads=days(start,7).map(d=>sum(routineFor(s,d),r=>r[1])+sum(s.tasks.filter(t=>occurs(t,d)),t=>t.minutes));
 const rank={Alta:0,Normal:1,Baixa:2};
 const result={};
 const items=[...s.weeklyItems].sort((a,b)=>(rank[a.priority]??1)-(rank[b.priority]??1)||weekdays.indexOf(a.weekday)-weekdays.indexOf(b.weekday));
 for(const item of items){
  const end=weekdays.indexOf(item.weekday);
  const candidates=loads.map((load,i)=>({i,free:s.availability[i]-load})).filter(x=>offset(start,x.i)>=from&&x.i<=(end<0?6:end)&&x.free>=Number(item.minutes));
  candidates.sort((a,b)=>b.free-a.free||a.i-b.i);
  if(candidates.length){const i=candidates[0].i;result[item.id]=offset(start,i);loads[i]+=Number(item.minutes)}
 }
 return result;
}
function agenda(s,d){
 const list=routineFor(s,d).map(([name,minutes,skill],i)=>({name,minutes,skill,category:'Inglês',key:'d-'+d+'-'+i})).filter(t=>+t.minutes>0);
 for(const t of s.tasks.filter(t=>occurs(t,d)))list.push({...t,key:taskKey(t,d),collection:'tasks'});
 const w=monday(d),plan=s.plans[w]||distribute(s,w);
 for(const t of s.weeklyItems.filter(t=>plan[t.id]===d))list.push({...t,key:'w-'+w+'-'+t.id,collection:'weeklyItems'});
 for(const [k,field,category] of [['academic','date','FIAP'],['contacts','next','FIAP'],['applications','date','CSC'],['milestones','date','CSC'],['docs','date','Documentos'],['letters','deadline','Carreira']]){
  for(const o of s[k].filter(o=>o[field]===d))list.push({...o,name:(k==='contacts'?'Contatar ':'')+o.name,category:o.category||category,key:['docs','milestones'].includes(k)?o.id:k+'-'+o.id+'-'+d,collection:k});
 }
 return list;
}
function overdue(s,d){
 const late=[];
 for(const t of s.tasks.filter(o=>isDate(o.date)&&o.date<d)){
  const dates=!t.repeat||t.repeat==='Única'?[t.date]:days(t.date,delta(t.date,d)).filter(date=>occurs(t,date));
  for(const date of dates){const key=taskKey(t,date);if(!s.checks[key])late.push({...t,occurrence:date,key,collection:'tasks'})}
 }
 return late.sort((a,b)=>a.occurrence.localeCompare(b.occurrence));
}
const studied=(s,a='0000',b='9999')=>sum(s.sessions.filter(x=>between(x.date,a,b)),x=>x.minutes);
const balance=(s,end='9999')=>sum(s.money.filter(x=>x.date<=end),x=>x.type==='Despesa'?-x.amount:x.amount);
const confirmed=s=>s.contacts.filter(o=>contactStages.indexOf(o.status)>=2).length;
const readyDocs=s=>s.docs.filter(o=>s.checks[o.id]).length;
const admissions=s=>s.applications.filter(o=>o.sent||['Enviada','Entrevista','Aprovada','Reprovada'].includes(o.status)).length+s.universities.filter(u=>['Enviada','Aprovada','Reprovada'].includes(u.status)&&!s.applications.some(a=>a.university===u.id)).length;
const progress=s=>percent([...s.docs,...s.milestones,...s.okrs].filter(x=>s.checks[x.id]).length,s.docs.length+s.milestones.length+s.okrs.length);
const weeklyGoal=s=>sum(s.routine,r=>sum(r,x=>x[1]));
function compatibility(s,u){
 let total=0,earned=0,known=0;
 criteria.forEach((_,i)=>{const value={'Atende':1,'Parcial':0.5,'Não atende':0}[u['fit'+i]];if(value!==undefined&&s.weights[i]>0){known++;total+=+s.weights[i];earned+=value*s.weights[i]}});
 return {score:total?Math.round(100*earned/total):null,known};
}
function reviewWord(word,right,d){
 const history=[...(word.history||[]),{date:d,right}];
 const streak=right?(Number(word.streak)||0)+1:0;
 return {...word,history,streak,next:offset(d,[1,2,4,8,16,32,64][Math.min(6,streak)])};
}
function dependencyChain(rows,id){
 const chain=[],seen=new Set();let item=rows.find(o=>o.id===id);
 while(item){if(seen.has(item.id))throw Error('A dependência criaria um ciclo.');seen.add(item.id);chain.unshift(item);item=rows.find(o=>o.id===item.depends)}
 return chain;
}
function criticalPath(s){
 const remaining=s.milestones.filter(o=>!s.checks[o.id]);
 const paths=remaining.map(o=>dependencyChain(remaining,o.id));
 return paths.sort((a,b)=>sum(b,o=>delta(o.start,o.date)+1)-sum(a,o=>delta(o.start,o.date)+1))[0]||[];
}
const severity=o=>({'Baixa':1,'Média':2,'Alta':3}[o.prob]||0)*({'Baixo':1,'Médio':2,'Alto':3}[o.impact]||0);
const hours=n=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(n/60);
const brl=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n);
const fmt=(d,opts={day:'numeric',month:'short'})=>isDate(d)?asDate(d).toLocaleDateString('pt-BR',opts):'Sem data';
