'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=v=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
const link=(v,label='Abrir fonte')=>safeURL(v)?'<a rel="noopener noreferrer" target="_blank" href="'+esc(safeURL(v))+'">'+esc(label)+' ↗</a>':'';
const paths={
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',brief:'M4 4h16v16H4z M8 9h8 M8 13h6 M8 17h3',sun:'M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M19 5l-1.5 1.5 M6.5 17.5L5 19 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',task:'M9 4h11v16H4V9 M2 5l2 2 4-5 M8 12h8 M8 16h5',calendar:'M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18',timeline:'M4 5h10 M8 11h11 M12 17h9 M4 3v18',book:'M12 5C8 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1v15',cap:'M2 9l10-5 10 5-10 5z M6 12v5q6 4 12 0v-5 M21 10v7',people:'M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M4 20q0-7 8-7t8 7',file:'M5 2h9l5 5v15H5z M14 2v6h5 M8 13h8 M8 17h6',compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M15.5 8.5l-2 5-5 2 2-5z',bank:'M2 8l10-5 10 5z M5 11v8 M10 11v8 M15 11v8 M20 11v8 M2 21h20',wallet:'M3 6h16v14H3z M3 6l13-3v3 M15 11h6v5h-6z',chart:'M3 3v18h18 M7 16l4-6 4 2 5-7',flag:'M5 22V3q4-2 8 0t7 0v10q-3 2-7 0t-8 0',settings:'M3 6h18 M3 12h18 M3 18h18 M7 3v6 M16 9v6 M9 15v6',search:'M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M15 15l6 6',chev:'M7 9l5 5 5-5',right:'M9 5l7 7-7 7',arrow:'M4 12h15 M14 7l5 5-5 5',plus:'M12 5v14 M5 12h14',close:'M5 5l14 14 M19 5L5 19',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 6v6l4 2',play:'M7 4l13 8-13 8z',pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0 M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',plane:'M2 13l8-2 8-8q3-1 2 2l-6 9 2 6-2 1-4-6-6 1z',menu:'M3 6h18 M3 12h18 M3 18h18',panel:'M3 4h18v16H3z M9 4v16',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',check:'M4 12l5 5L20 6',shield:'M12 2l8 4v6q0 6-8 10-8-4-8-10V6z',layers:'M2 8l10-5 10 5-10 5z M2 13l10 5 10-5 M2 18l10 5 10-5',timer:'M19 14a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M12 10v4l3 1 M9 2h6 M12 2v4',target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',bars:'M4 20V9h3v11z M10 20V4h3v16z M16 20v-8h3v8z'
};
const icons=['grid','brief','sun','layers','task','calendar','timeline','chart','book','target','book','layers','file','bars','book','cap','people','file','file','people','layers','compass','bank','book','flag','file','task','plane','wallet','target','shield','chart','star','book','settings','shield','file','sun'];
const pages=Object.values(groups).flat();
function ico(name){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paths[name]||paths.file)+'"/></svg>'}
let S,page='Dashboard',detail=null,rawSaved=null,actions=new Map(),sequence=0, toastTimeout;
const UI={period:7,day:today(),week:monday(today()),calendar:today(),calMode:'Mensal',timeline:'Timeline',uniMode:'Cards',report:'Semanal',reportDate:today(),flash:false,taskFilter:'Todas', category:'Todas',noteFolder:'Todas'};
function action(fn){const key=String(++sequence);actions.set(key,fn);return ' data-act="'+key+'"'}
function btn(label,fn,icon='',cls='',title=''){return '<button type="button" class="'+cls+'"'+action(fn)+(title?' title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+'>'+(icon?ico(icon):'')+esc(label)+'</button>'}
const ib=(label,fn,icon)=>btn('',fn,icon,'ghost icon',label);
const navBtn=(label,p)=>btn(label,()=>go(p),'arrow','textbtn');
const chip=(s,tone='')=>'<span class="chip '+tone+'">'+esc(s)+'</span>';
const bar=(n,tone='')=>'<div class="bar '+tone+'"><i style="width:'+Math.max(0,Math.min(100,Number(n)||0))+'%"></i></div>';
const empty=s=>'<p class="empty">'+esc(s)+'</p>';
function panel(title,content,tools='',icon=''){return '<section class="panel"><div class="panel-head"><h2>'+(icon?ico(icon):'')+esc(title)+'</h2><div class="tools">'+tools+'</div></div>'+content+'</section>'}
const stat=(label,value,foot,icon='chart',tone='')=>'<article class="stat"><div class="stat-title"><span class="iconbox '+tone+'">'+ico(icon)+'</span>'+esc(label)+'</div><div class="stat-val">'+esc(value)+'</div><div class="stat-foot">'+esc(foot)+'</div></article>';
const section=(title,tools='')=>'<div class="section-head"><h2>'+esc(title)+'</h2><div class="tools">'+tools+'</div></div>';
const grid=(s,cls='grid')=>'<div class="'+cls+'">'+s+'</div>';
const stack=(...items)=>grid(items.join(''),'stack');
const buttonNew=(k,initial={})=>btn('Adicionar',()=>editRecord(k,null,initial),'plus','small');
const groupOf=p=>Object.keys(groups).find(k=>groups[k].includes(p));
function toast(message){$('toast').textContent=message;$('toast').className='show';clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>{$('toast').className='';$('toast').textContent=''},3200)}
function modal(title,body){const d=$('dialog');d.innerHTML='<header><h2 id="dialog-title">'+esc(title)+'</h2>'+ib('Fechar',()=>d.close(),'close')+'</header><div class="dialog-body">'+body+'</div>';if(!d.open)d.showModal();d.scrollTop=0}
function guard(fn){try{return fn()}catch(e){modal('Não foi possível concluir','<p>'+esc(e.message)+'</p>')}}
function persist(next,sync=true){
 if(localStorage.getItem(KEY)!==rawSaved)throw Error('Os dados mudaram em outra aba. Recarregue antes de continuar.');
 const json=JSON.stringify(next);
 try{localStorage.setItem(KEY,json)}catch{throw Error('O navegador recusou o salvamento. Exporte uma cópia e verifique o espaço disponível.')}
 S=next;rawSaved=json;
 if(sync)queueCloudSync();
}
function change(fn,rerender=true){const next=structuredClone(S);fn(next);persist(next);if(rerender)render()}
function toggleCheck(key){change(s=>{s.checks[key]=!s.checks[key];if(s.checks[key])s.checkDates[key]=today();else delete s.checkDates[key]})}
function download(name,content,type='text/plain;charset=utf-8'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function selectControl(values,current,fn,label){
 const id='select-'+ ++sequence;
 queueMicrotask(()=>{const el=$(id);if(el)el.onchange=()=>guard(()=>fn(el.value))});
 return '<select id="'+id+'" aria-label="'+esc(label)+'">'+values.map(x=>'<option '+(String(x)===String(current)?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>';
}
function dateControl(d,fn,label='Data'){const id='date-'+ ++sequence;queueMicrotask(()=>{const e=$(id);if(e)e.onchange=()=>{if(isDate(e.value))guard(()=>fn(e.value))}});return '<input type="date" id="'+id+'" value="'+esc(d)+'" aria-label="'+esc(label)+'">'}
function fieldHTML(f,value,record){
 const [key,label,type='text',required]=f;
 const opts=typeof type==='string'&&type.startsWith('#')?S[type.slice(1)].filter(o=>o.id!==record?.id||!['depends','parent','related'].includes(key)).map(o=>[o.id,recordTitle(o)]):Array.isArray(type)?type.map(v=>[v,v]):null;
 const attrs=' name="'+esc(key)+'" '+(required?'required':'');
 let input;
 if(opts){if(value&&!opts.some(o=>o[0]===value))opts.unshift([value,value]);input='<select'+attrs+'>'+((typeof type==='string'||!required&&value==='')?'<option value="">Selecione</option>':'')+opts.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'}
 else if(type==='long')input='<textarea'+attrs+'>'+esc(value)+'</textarea>';
 else if(type==='check')input='<input type="checkbox" name="'+esc(key)+'" '+(value?'checked':'')+'>';
 else{const ranges={positive:'min="0.001" step="any"',integer:'min="0" step="1"',amount:'min="0" step="any"',band:'min="1" max="6" step=".5"',grade:'min="0" max="10" step="any"',rating:'min="1" max="5" step="1"',year:'min="1900" max="2200" step="1"'};const numeric=Object.hasOwn(ranges,type);
 input='<input'+attrs+' type="'+(numeric?'number':type)+'" '+(numeric?ranges[type]:'')+' value="'+esc(value)+'">'}
 return '<label class="field '+(type==='long'?'wide':'')+'">'+esc(label)+(required?' *':'')+input+'</label>';
}
function formDialog(title,fields,record,onSave,extra=''){
 modal(title,'<form id="edit-form">'+extra+'<div class="formgrid">'+fields.map(f=>fieldHTML(f,record[f[0]]??(f[2]==='date'&&f[3]?today():undefined),record)).join('')+'</div><div class="tools form-actions"><button class="primary" type="submit">'+ico('check')+'Salvar</button>'+btn('Cancelar',()=>$('dialog').close())+'</div></form>');
 $('edit-form').onsubmit=e=>{e.preventDefault();const data={};for(const [k,label,type] of fields){
 const el=e.target.elements.namedItem(k);el.setCustomValidity('');
 let v=type==='check'?el.checked:el.value.trim();
 if(type==='url'&&v&&!safeURL(v)){el.setCustomValidity('Informe um endereço HTTP ou HTTPS.');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return}
 if(el.required&&v===''){el.setCustomValidity('Preencha '+label+'.');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return}
 if(el.type==='number'&&v!=='')v=Number(v);data[k]=v;
 }guard(()=>{onSave(data);$('dialog').close();render();toast('Alterações salvas')})};
}
function editRecord(k,id=null,initial={}){
 const existing=S[k].find(o=>o.id===id),record=existing||initial;
 const fields=forms[k][1].map(f=>existing&&f[2]==='date'&&record[f[0]]&&!isDate(record[f[0]])?[f[0],f[1]+' · valor anterior em texto','text',f[3]]:k==='scores'&&record.legacyScale&&f[0]==='score'?['score','Nota geral na escala original','amount',true]:f);
 formDialog((existing?'Editar ':'Novo registro · ')+forms[k][0],fields,record,data=>{
 if(data.start&&data.date&&data.start>data.date)throw Error('A data final deve ser igual ou posterior ao início.');
 if(k==='scholarships'&&data.status==='Confirmado no edital'&&(!data.link||!data.year||!data.verified))throw Error('Informe a fonte oficial, o ano e a verificação do edital.');
 change(s=>{const o={...record,...data,id:id||uid(),updated:today()};
 if(k==='milestones'||k==='course'||k==='library'){const dep=k==='course'?'parent':k==='library'?'related':'depends';dependencyChain([...s[k].filter(x=>x.id!==id),o].map(x=>({...x,depends:x[dep]})),o.id)}
 if(k==='tasks'&&existing&&(!existing.repeat||existing.repeat==='Única')&&o.repeat==='Única'&&o.date!==existing.date){const oldKey=taskKey(existing,existing.date),newKey=taskKey(o,o.date);if(s.checks[oldKey]){s.checks[newKey]=true;if(s.checkDates[oldKey])s.checkDates[newKey]=s.checkDates[oldKey];delete s.checks[oldKey];delete s.checkDates[oldKey]}}
 if(k==='risks')o.history=[...(record.history||[]),{date:today(),note:[o.status,o.prob,o.impact,o.note].filter(Boolean).join(' · ')}];
 if(k==='practices'&&existing)o.versions=[...(record.versions||[]),{date:today(),text:record.answer}];
 if(k==='interactions'){const person=s.contacts.find(p=>p.id===o.contact);if(person&&(!person.last||person.last<o.date))person.last=o.date}
 if(k==='applications'&&['Enviada','Entrevista','Aprovada','Reprovada'].includes(o.status)&&!o.sent)o.sent=today();
 if(existing)s[k][s[k].findIndex(x=>x.id===id)]=o;else s[k].push(o);
 },false);
 });
 if(existing)$('edit-form').querySelector('.form-actions').insertAdjacentHTML('beforeend',btn('Excluir registro',()=>removeRecord(k,existing),'','small danger'));
}
function removeRecord(k,o){modal('Excluir registro?', '<p>'+esc(recordTitle(o))+'</p><div class="tools">'+btn('Cancelar',()=>$('dialog').close())+btn('Excluir',()=>{
 change(s=>{s[k]=s[k].filter(x=>x.id!==o.id);for(const [collection,[,fields]] of Object.entries(forms)){for(const [field,,type] of fields.filter(f=>f[2]==='#'+k))for(const r of s[collection])if(r[field]===o.id)r[field]=''}},false);$('dialog').close();detail=null;render()
 },'','danger')+'</div>')}
function displayValue(k,f,o){const [key,,type]=f;const v=o[key];if(typeof type==='string'&&type.startsWith('#'))return S[type.slice(1)].find(r=>r.id===v)?.name||v;if(type==='check')return v?'Sim':'Não';return v}
function recordDetails(k,o){const fields=forms[k][1].filter(f=>o[f[0]]!==undefined&&o[f[0]]!==''&&f[0]!=='name');
 return fields.map(f=>'<div class="item"><div class="grow"><small>'+esc(f[1])+'</small>'+(f[2]==='url'?link(o[f[0]]):esc(displayValue(k,f,o)))+'</div></div>').join('')}
const editBtn=(k,o)=>btn('Editar',()=>editRecord(k,o.id),'','small');
function openRecord(k,o){modal(recordTitle(o),recordDetails(k,o)+(o.history||[]).map(h=>'<p class="sub">'+esc(h.date)+' · '+esc(h.note??(h.right?'Acerto':'Revisar'))+'</p>').join('')+(o.versions||[]).map(v=>'<details><summary>Versão · '+esc(v.date)+'</summary><pre>'+esc(v.text)+'</pre></details>').join('')+'<div class="tools">'+editBtn(k,o)+btn('Excluir',()=>removeRecord(k,o),'','small danger')+'</div>')}
function recordRows(k,rows=S[k],open=o=>openRecord(k,o)){
 return rows.length?rows.map(o=>'<div class="item"><div class="grow"><b>'+esc(recordTitle(o))+'</b><small>'+esc([o.kind||o.type||o.status,o.date,o.minutes?Number(o.minutes).toLocaleString('pt-BR',{maximumFractionDigits:1})+' min':'',o.amount!==undefined?brl(+o.amount):'',o.rate?brl(+o.rate)+' / '+o.currency:'',o.score!==undefined?'Nota '+o.score:'',o.meaning||o.note].filter(Boolean).join(' · '))+'</small></div>'+btn('Abrir',()=>open(o),'right','small')+'</div>').join(''):empty('Nenhum registro. Use Adicionar para começar.');
}
const collection=(k,title,rows=S[k],initial={},open)=>panel(title,recordRows(k,rows,open),buttonNew(k,initial));
function go(p,id=null){if(!pages.includes(p))return;if(page==='Writing Studio'&&(p!==page||detail!==id))UI.writingSnapshot=null;detail=id;document.body.classList.remove('menu-open','writing-focus');$('backdrop').hidden=true;if($('dialog').open)$('dialog').close();const hash='#'+encodeURIComponent(p)+(id?'/'+encodeURIComponent(id):'');if(location.hash!==hash)history.pushState(null,'',hash);page=p;render();window.scrollTo(0,0);$('main').focus({preventScroll:true})}
function taskLine(t,focus=true){return '<div class="item task-line"><input type="checkbox" aria-label="'+esc(t.name)+'" '+(S.checks[t.key]?'checked':'')+action(()=>toggleCheck(t.key))+'><div class="grow"><b class="'+(S.checks[t.key]?'done':'')+'">'+esc(t.name)+'</b><small>'+esc([t.time,t.occurrence?fmt(t.occurrence):'',t.category,t.minutes?t.minutes+' min':'',t.priority==='Alta'?'Prioridade alta':''].filter(Boolean).join(' · '))+'</small></div>'+(focus?ib('Foco em '+t.name,()=>startFocus(t),'play'):'')+(t.collection?ib('Editar '+t.name,()=>editRecord(t.collection,t.id),'settings'):'')+'</div>'}
const listedChecks=(k,rows)=>rows.map(o=>taskLine({name:o.name,key:o.id,collection:k,id:o.id},false)).join('');
const pageCollections={tasks:'Tarefas',weeklyItems:'Semana',sessions:'Inglês',course:'Fluency',phases:'TOEFL',scores:'Simulados',vocab:'Vocabulário',errors:'Diário de erros',materials:'Materiais',academic:'FIAP',contacts:'Professores',interactions:'Professores',letters:'Writing Studio',practices:'Entrevistas',portfolio:'Portfólio',universities:'Universidades',applications:'Candidaturas',docs:'Documentação',travel:'Viagem',guides:'China Explorer',cities:'China Explorer',scholarships:'Bolsas',money:'Financeiro',budgets:'Financeiro',rates:'Financeiro',reviews:'Relatórios',risks:'Riscos',okrs:'OKRs',library:'Anotações',milestones:'Cronograma'};