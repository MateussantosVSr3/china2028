'use strict';
const geo=[[39.90,116.41],[31.23,121.47],[22.54,114.06],[23.13,113.26],[30.27,120.15],[32.06,118.80],[24.48,118.09],[30.59,114.31],[30.57,104.07],[39.34,117.36],[34.34,108.94],[31.30,120.59]];
function cityMap(onPick){
 const nodes=S.cities.filter(o=>cityNames.includes(o.name));
 return '<svg width="100%" viewBox="0 0 640 320" role="group" aria-label="Mapa de coordenadas das cidades"><rect width="640" height="320" rx="10" fill="var(--side)"/>'+[105,110,115,120].map(l=>'<path d="M'+((l-102)*29)+' 10v290" stroke="var(--line)" stroke-dasharray="3 3"/><text x="'+((l-102)*29+2)+'" y="313" fill="var(--muted)" font-size="10">'+l+'° E</text>').join('')+[25,30,35,40].map(l=>'<path d="M0 '+((42-l)*14)+'h630" stroke="var(--line)" stroke-dasharray="3 3"/><text y="'+((42-l)*14-3)+'" x="4" fill="var(--muted)" font-size="10">'+l+'° N</text>').join('')+nodes.map(o=>{const i=cityNames.indexOf(o.name),[lat,lon]=geo[i],x=(lon-102)*29,y=(42-lat)*14;const off={1:[7,-7],2:[7,11],3:[-58,4],4:[-40,15],5:[-48,-3],11:[0,-16]}[i]||[7,-5];
 return '<g role="button" tabindex="0" aria-label="'+esc(o.name)+'" style="cursor:pointer"'+action(()=>onPick(o))+'><title>'+esc(o.name)+'</title><circle cx="'+x+'" cy="'+y+'" r="6" fill="var(--red)" stroke="var(--text)"/><text x="'+(x+off[0])+'" y="'+(y+off[1])+'" font-size="11" fill="var(--text)">'+esc(o.name)+'</text></g>'}).join('')+'</svg>';
}
function explorer(){
 const guides=S.guides.filter(o=>o.section==='China Explorer'),o=S.cities.find(o=>o.id===detail)||guides.find(o=>o.id===detail);
 if(o){const k=S.cities.includes(o)?'cities':'guides',i=cityNames.indexOf(o.name);
 return stack(panel(o.name,(i>=0?'<img src="assets/city-'+i+'.jpg" alt="Representação de '+esc(o.name)+'" style="width:100%;max-height:240px;object-fit:cover;border-radius:8px">':'')+recordDetails(k,o),btn('Explorar',()=>go('China Explorer'),'compass','small')+editBtn(k,o)));}
 return stack(panel('Explorador de cidades',cityMap(o=>go('China Explorer',o.id)),chip('Coordenadas aproximadas')),grid(S.cities.map(o=>{const i=cityNames.indexOf(o.name);return '<article class="tile">'+(i>=0?'<img loading="lazy" src="assets/city-'+i+'.jpg" alt="Representação de '+esc(o.name)+'">':'')+'<h3>'+esc(o.name)+'</h3><p class="sub">'+esc(o.opportunities||o.note||'Pesquisa acadêmica e vida na cidade')+'</p>'+btn('Explorar cidade',()=>go('China Explorer',o.id),'arrow','textbtn')+'</article>'}).join('')),
 collection('guides','Guia de vida na China',guides,{section:'China Explorer'},x=>go('China Explorer',x.id)));
}
function cscPage(){
 const list=S.guides.filter(o=>o.section==='Enciclopédia CSC');
 return stack(panel('Chinese Government Scholarship','<p>As referências históricas abaixo documentam processos institucionais específicos. Para planejar 2028, registre a chamada do ciclo e sua última verificação.</p><p>'+link(official.campus,'Campus China')+' · '+link(official.csc,'China Scholarship Council')+'</p>'),
 panel('Passo a passo','<ol>'+['Localize o programa, o edital do ciclo e a autoridade receptora.','Confira formação aceita, idioma, financiamento e prazo.','Solicite orientações sobre pré-admissão e cartas.','Prepare o Study Plan e reúna os documentos exigidos.','Envie pelos sistemas indicados e registre o comprovante.','Acompanhe entrevista, resultado, matrícula e visto nos canais oficiais.'].map(s=>'<li>'+s+'</li>').join('')+'</ol>'),
 panel('Verificações da candidatura',cscChecks.map((name,i)=>taskLine({name,key:'csc-'+i},false)).join('')),
 panel('Enciclopédia e fontes',list.map(o=>'<details><summary>'+esc(o.name)+' '+chip(o.status||'A verificar')+'</summary><p>'+esc(o.note)+'</p><p class="sub">'+esc([o.source,'Edital '+(o.year||'sem ano identificado'),'Verificação '+(o.verified||'pendente')].join(' · '))+'</p><div class="tools">'+link(o.link,'Consultar fonte')+editBtn('guides',o)+'</div></details>').join(''),buttonNew('guides',{section:'Enciclopédia CSC'})));
}
function uniScore(o){const {score,known}=compatibility(S,o);return (score===null?'Sem avaliação':score+'%')+' · '+known+'/'+criteria.length+' critérios'}
function fitWeights(){formDialog('Pesos de compatibilidade',criteria.map((c,i)=>['w'+i,c,'integer',true]),Object.fromEntries(S.weights.map((w,i)=>['w'+i,w])),data=>change(s=>{s.weights=criteria.map((_,i)=>data['w'+i])},false),'<p class="sub">Peso zero ignora o critério. A média ponderada considera apenas avaliações conhecidas.</p>')}
function universityPage(){
 const mode=UI.uniMode,open=o=>openRecord('universities',o);
 const display=o=>'<article class="tile"><div class="spread">'+chip(o.status||'A pesquisar')+ib(o.favorite?'Remover dos favoritos':'Favoritar instituição',()=>change(s=>{const u=s.universities.find(x=>x.id===o.id);u.favorite=!u.favorite}),'star')+'</div><h3>'+esc(o.name)+'</h3><p class="sub">'+esc(o.course||'Programa a investigar')+'</p><p>'+esc(uniScore(o))+'</p><div class="tools">'+btn('Detalhes',()=>open(o),'right','small')+editBtn('universities',o)+'</div></article>';
 const heads=['Instituição','Etapa','Programa','Cidade','Compatibilidade','Fonte'];
 const table=rows=>'<div class="scroll"><table class="data-table"><thead><tr>'+heads.map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+rows.map(o=>'<tr><td>'+btn(o.name,()=>open(o),'','textbtn')+'</td><td>'+esc(o.status)+'</td><td>'+esc(o.course||'—')+'</td><td>'+esc(o.city||'—')+'</td><td>'+esc(uniScore(o))+'</td><td>'+link(o.link)+'</td></tr>').join('')+'</tbody></table></div>';
 let body='';
 if(mode==='Tabela')body=table(S.universities);
 else if(mode==='Comparador'){const options=S.universities;if(options.length<2)body=empty('Cadastre duas instituições para comparar.');else{
 const left=options.find(o=>o.id===UI.uniA)||options[0],right=options.find(o=>o.id===UI.uniB&&o.id!==left.id)||options.find(o=>o.id!==left.id);
 const picker=(o,key)=>{const id='uni-'+key;queueMicrotask(()=>{if($(id))$(id).onchange=e=>{UI[key]=e.target.value;render()}});return '<select aria-label="Universidade para comparar" id="'+id+'">'+options.map(u=>'<option value="'+esc(u.id)+'" '+(u.id===o.id?'selected':'')+'>'+esc(u.name)+'</option>').join('')+'</select>'};
 body=panel('Comparar programas','<div class="filters">'+picker(left,'uniA')+picker(right,'uniB')+'</div>'+table([left,right])+'<div class="scroll"><table class="data-table"><tr><th>Critério</th><th>'+esc(left.name)+'</th><th>'+esc(right.name)+'</th></tr>'+criteria.map((c,i)=>'<tr><td>'+esc(c)+'</td><td>'+esc(left['fit'+i]||'Desconhecido')+'</td><td>'+esc(right['fit'+i]||'Desconhecido')+'</td></tr>').join('')+'</table></div>')}}
 else if(mode==='Kanban')body='<div class="shelf">'+stages.map(k=>'<div class="lane"><h3>'+esc(k)+'</h3>'+S.universities.filter(o=>o.status===k).map(display).join('')+'</div>').join('')+'</div>';
 else if(mode==='Mapa')body=panel('Instituições por cidade',cityMap(c=>modal(c.name,recordRows('universities',S.universities.filter(o=>o.city?.toLowerCase()===c.name.toLowerCase()))))+'<small>Cadastre a cidade na ficha da universidade para incluí-la no mapa.</small>');
 else{const list=S.universities.filter(o=>mode!=='Favoritos'||o.favorite);body=list.length?grid(list.map(display).join('')):empty('Marque uma instituição com a estrela para encontrá-la aqui.')}
 return stack(panel('Radar de universidades','<p class="sub">A compatibilidade mede o alinhamento com seu perfil. Requisitos desconhecidos ficam fora do cálculo. A lista inicial é uma pauta de pesquisa.</p>',buttonNew('universities')+btn('Pesos',fitWeights,'settings','small')),
 '<div class="filters">'+['Cards','Tabela','Kanban','Favoritos','Comparador','Mapa'].map(m=>btn(m,()=>{UI.uniMode=m;render()},'','small '+(m===mode?'selected':''))).join('')+'</div>',body);
}
function eventsIn(start,end,category='Todas'){
 const rows=[];
 for(const [k,field,c] of [['milestones','date','CSC'],['academic','date','FIAP'],['applications','date','CSC'],['contacts','next','FIAP'],['letters','deadline','Carreira'],['universities','deadline','Universidades'],['docs','date','Documentos'],['travel','date','Pessoal'],['risks','date','Pessoal'],['phases','date','Inglês']]){
 for(const o of S[k])if(isDate(o[field])&&between(o[field],start,end))rows.push({id:k+'-'+o.id,date:o[field],name:o.name,category:o.category||c,k,o})}
 for(const d of days(start,delta(start,end)+1))for(const o of S.tasks)if(occurs(o,d))rows.push({id:taskKey(o,d),date:d,name:o.name,category:o.category||'Pessoal',k:'tasks',o});
 for(const [name,date,cat] of [['TOEFL',S.exam,'Inglês'],['Graduação FIAP',S.graduation,'FIAP'],['Embarque estimado',S.departure,'Pessoal']])if(between(date,start,end))rows.push({id:name,name,date,category:cat});
 return rows.filter(o=>category==='Todas'||o.category===category).sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name));
}
function icsText(rows){
 const escape=v=>String(v).replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(',','\\,').replaceAll(';','\\;').replaceAll('\r','');
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//China 2028//Mission Control 2.0//PT','CALSCALE:GREGORIAN'];
 for(const e of rows)lines.push('BEGIN:VEVENT','UID:'+encodeURIComponent(e.id)+'@china2028.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+e.date.replaceAll('-',''),'DTEND;VALUE=DATE:'+offset(e.date,1).replaceAll('-',''),'SUMMARY:'+escape(e.name),'CATEGORIES:'+escape(e.category),'END:VEVENT');
 lines.push('END:VCALENDAR');const enc=new TextEncoder();
 return lines.map(line=>{let result='',width=0;for(const ch of line){const size=enc.encode(ch).length;if(width+size>75){result+='\r\n ';width=1}result+=ch;width+=size}return result}).join('\r\n')+'\r\n';
}
function calendarPage(){
 const d=UI.calendar,mode=UI.calMode,year=d.slice(0,4),month=d.slice(0,7)+'-01',start=mode==='Anual'?year+'-01-01':mode==='Semanal'?monday(d):month;
 const last=new Date(asDate(month));last.setMonth(last.getMonth()+1);last.setDate(0);
 const end=mode==='Anual'?year+'-12-31':mode==='Semanal'?offset(start,6):localDate(last);
 const rows=eventsIn(start,end,UI.category),open=e=>e.k?openRecord(e.k,e.o):go('Configurações');
 const jump=n=>{let x=asDate(start);if(mode==='Anual')x.setFullYear(x.getFullYear()+n);else if(mode==='Mensal')x.setMonth(x.getMonth()+n);else x.setDate(x.getDate()+n*7);UI.calendar=localDate(x);render()};
 const controls='<div class="filters">'+btn('Anterior',()=>jump(-1),'','small')+dateControl(d,x=>{UI.calendar=x;render()})+btn('Próximo',()=>jump(1),'','small')+selectControl(['Mensal','Semanal','Anual'],mode,x=>{UI.calMode=x;render()},'Visualização')+selectControl(['Todas',...subjects],UI.category,x=>{UI.category=x;render()},'Categoria')+btn('Exportar ICS',()=>download('calendario.ics',icsText(rows),'text/calendar'),'calendar','small')+'</div>';
 let cal;
 if(mode==='Anual')cal=grid(Array.from({length:12},(_,i)=>{const m=year+'-'+String(i+1).padStart(2,'0');return panel(fmt(m+'-01',{month:'long'}),'<p>'+rows.filter(x=>x.date.startsWith(m)).length+' eventos</p>',btn('Ver mês',()=>{UI.calMode='Mensal';UI.calendar=m+'-01';render()},'','small'))}).join(''),'triplets');
 else cal='<div class="calendar">'+weekdays.map(w=>'<b class="heat-label">'+w+'</b>').join('')+(mode==='Mensal'?'<span></span>'.repeat(weekday(start)):'')+days(start,delta(start,end)+1).map(day=>'<div class="daycell '+(day===today()?'current':'')+'"><b>'+Number(day.slice(-2))+'</b>'+rows.filter(e=>e.date===day).map(e=>btn(e.name,()=>open(e),'','cal-event',e.name)).join('')+'</div>').join('')+'</div>';
 return panel('Calendário estratégico',controls+cal,buttonNew('tasks',{date:d}));
}
function timelinePage(){
 const list=S.milestones.filter(o=>UI.category==='Todas'||o.category===UI.category).sort((a,b)=>a.start.localeCompare(b.start)),path=criticalPath(S);
 const span=Math.max(1,delta(S.planStart,S.planEnd)+1);
 return stack(panel('Cronograma estratégico','<p class="sub">Os marcos iniciais são estimativas de planejamento. A confirmação de prazos depende do edital ou da instituição.</p>',selectControl(['Timeline','Gantt'],UI.timeline,x=>{UI.timeline=x;render()},'Visualização')+selectControl(['Todas',...subjects],UI.category,x=>{UI.category=x;render()},'Categoria')+buttonNew('milestones')),
 panel('Caminho crítico por duração',path.length?'<p>'+path.map(x=>esc(x.name)).join(' → ')+'</p><p class="sub">Maior soma de durações na cadeia de dependências pendentes. Cadastre vínculos entre marcos para refinar a análise.</p>':empty('Todos os marcos foram concluídos.')),
 ...[...new Set(list.map(o=>o.start.slice(0,7)))].map(month=>panel(fmt(month+'-01',{month:'long',year:'numeric'}),list.filter(o=>o.start.startsWith(month)).map(o=>{
 const dep=S.milestones.find(x=>x.id===o.depends),blocked=dep&&!S.checks[dep.id];return taskLine({name:o.name,key:o.id,collection:'milestones',id:o.id},false)+'<div class="row">'+chip(o.certainty||'Estimado')+'<small>'+esc(fmt(o.start)+' – '+fmt(o.date))+'</small>'+(blocked?chip('Bloqueado por '+dep.name,'red'):'')+'</div>'+(UI.timeline==='Gantt'?'<div class="bar gold"><i style="margin-left:'+percent(Math.max(0,delta(S.planStart,o.start)),span)+'%;width:'+Math.max(.5,percent(delta(o.start,o.date)+1,span))+'%"></i></div>':'')}).join(''))));
}