'use strict';
const periodSwitch=()=>selectControl([7,28,84],UI.period,n=>{UI.period=+n;render()},'Período em dias');
function briefings(d=today()){
 const result=[], push=(rank,title,body,target,open)=>result.push({rank,title,body,target,open:open||(()=>go(target))});
 const w=monday(d),actual=studied(S,w,d),planned=weeklyGoal(S);
 const late=overdue(S,d);if(late.length)push(0,'Retomar atividades atrasadas',late.length+' tarefa(s) aguardando conclusão.','Tarefas',()=>{UI.taskFilter='Atrasadas';go('Tarefas')});
 for(const [k,field,target,complete] of [['applications','date','Candidaturas',o=>o.sent||['Enviada','Aprovada','Reprovada'].includes(o.status)],['universities','deadline','Universidades',o=>['Enviada','Aprovada','Reprovada'].includes(o.status)],['contacts','next','Professores',o=>o.last>=o.next],['letters','deadline','Writing Studio',o=>['Concluída','Enviada'].includes(o.status)],['academic','date','FIAP',o=>o.status==='Concluído']]){
 for(const o of S[k].filter(o=>isDate(o[field])&&delta(d,o[field])<=14&&!complete(o)))push(delta(d,o[field])<=3?0:1,o.name,(k==='contacts'?'Contato planejado':'Prazo')+' · '+fmt(o[field]),target,()=>{go(target);openRecord(k,o)})}
 if(delta(d,S.exam)>=0&&delta(d,S.exam)<=30)push(0,'Revisar preparação para o TOEFL','Faltam '+delta(d,S.exam)+' dias para sua data planejada.','TOEFL');
 if(actual<planned)push(1,'Completar o plano de inglês',hours(actual)+' de '+hours(planned)+' h na semana. Restam '+hours(planned-actual)+' h.','Meu Dia');
 if(confirmed(S)<S.recommendGoal)push(1,'Construir a rede de recomendação',confirmed(S)+' de '+S.recommendGoal+' professores com apoio confirmado.','Professores');
 if(readyDocs(S)<S.docs.length)push(2,'Organizar o dossiê',S.docs.length-readyDocs(S)+' documentos pendentes no planejamento.','Documentação');
 const unverified=S.universities.filter(o=>!isDate(o.verified));if(unverified.length)push(2,'Verificar requisitos dos programas',unverified.length+' instituições aguardam verificação registrada.','Universidades');
 if(balance(S)<S.target)push(2,'Revisar a reserva financeira','Faltam '+brl(S.target-balance(S))+' para a meta.','Financeiro');
 for(const r of S.risks.filter(o=>severity(o)>=6&&!['Mitigado','Encerrado'].includes(o.status)))push(0,r.name,r.prevent||'Defina uma ação preventiva.','Riscos',()=>{go('Riscos');openRecord('risks',r)});
 return result.sort((a,b)=>a.rank-b.rank);
}
function briefingList(rows){return rows.map(r=>'<div class="item"><span class="dot '+['red','gold',''][r.rank]+'"></span><div class="grow"><b>'+esc(r.title)+'</b><small>'+esc(r.body)+'</small></div>'+ib('Abrir '+r.target,r.open,'right')+'</div>').join('')||empty('Nenhuma pendência identificada pelas regras atuais.')}
function heatmap(n=84){
 const first=monday(offset(today(),1-n)),dates=days(first,delta(first,today())+1);
 return '<div class="spread heat-label"><span>'+esc(fmt(first))+'</span><span>'+esc(fmt(today()))+'</span></div><div class="heat" style="grid-template-columns:repeat('+Math.ceil(dates.length/7)+',minmax(0,1fr))">'+dates.map(d=>{const m=studied(S,d,d);return '<i role="img" aria-label="'+esc(d+' · '+m+' minutos')+'" title="'+esc(d+' · '+m+' min')+'" data-l="'+(m?Math.min(4,Math.ceil(m/30)):0)+'"></i>'}).join('')+'</div><small>Uma célula por dia · intensidade a cada 30 minutos registrados</small>';
}
function barsChart(points,legend='Planejado / realizado'){
 const max=Math.max(1,...points.flatMap(o=>[o.a,o.b]));
 return '<div class="chart" role="img" aria-label="'+esc(legend+' · '+points.map(o=>o.label+' '+o.a+' / '+o.b).join(', '))+'">'+points.map(o=>'<div class="chart-col" title="'+esc(o.label+' · '+o.a+' / '+o.b)+'"><div class="chart-bars"><i class="plan" style="height:'+percent(o.a,max)+'%"></i><i style="height:'+percent(o.b,max)+'%"></i></div><small>'+esc(o.label)+'</small></div>').join('')+'</div><div class="chart-legend"><span><i class="dot gold"></i> '+esc(legend.split('/')[0])+'</span><span><i class="dot"></i> '+esc(legend.split('/')[1]||'Realizado')+'</span></div>';
}
function studyChart(n){
 const dates=days(offset(today(),1-n),n),groups=new Map();
 for(const d of dates){const key=n<=7?d:n<=28?monday(d):d.slice(0,7)+'-01';const point=groups.get(key)||{label:n<=7?weekdays[weekday(d)]:n<=28?fmt(key):fmt(key,{month:'short'}),a:0,b:0};point.a+=sum(routineFor(S,d),x=>x[1]);point.b+=studied(S,d,d);groups.set(key,point)}
 return barsChart([...groups.values()],'Planejado (min) / Estudado (min)');
}
const latestScore=()=>[...S.scores].filter(o=>!o.legacyScale).sort((a,b)=>b.date.localeCompare(a.date))[0];
function radar(){
 const score=latestScore(),list=skills.map(s=>score?.[s]||null),vp=[[130,22],[205,87],[130,152],[55,87]];
 const points=(values)=>values.map((v,i)=>[130+(vp[i][0]-130)*v/6,87+(vp[i][1]-87)*v/6].join(',')).join(' ');
 return '<svg class="radar" viewBox="0 0 260 174" role="img" aria-label="'+esc(skills.map((s,i)=>s+' '+(list[i]??'sem nota')).join(', '))+'">'+[2,4,6].map(n=>'<polygon points="'+points([n,n,n,n])+'" fill="none" stroke="var(--line)"/>').join('')+'<polygon points="'+points(S.skillTargets)+'" fill="none" stroke="var(--gold)" stroke-dasharray="4 3"/>'+(list.every(Boolean)?'<polygon points="'+points(list)+'" stroke="var(--green)" fill="#34d39933"/>':'')+skills.map((s,i)=>'<text x="'+[130,224,130,30][i]+'" y="'+[12,90,169,90][i]+'" text-anchor="middle">'+s+'</text>').join('')+'</svg><small>'+esc(list.every(Boolean)?'Verde · última avaliação. Dourado · metas.':'Dourado · metas. Registre as quatro notas para visualizar seu desempenho.')+'</small>';
}
function dashboard(){
 const d=today(),w=monday(d),list=agenda(S,d),done=list.filter(t=>S.checks[t.key]).length,overall=progress(S);
 const dailySum=sum(routineFor(S,d),x=>x[1]),amount=balance(S),m=studied(S,w,d);
 const title=S.title==='CHINA 2028'?'CHINA <em>2028</em>':esc(S.title);
 const hero='<section class="hero"><div><span class="eyebrow"><i class="dashline"></i> Missão internacional</span><h2>'+title+'</h2><p>'+esc(S.objective)+'</p><p class="motto">Every day brings me closer.</p><div class="countdown">'+ico('plane')+'<b>'+Math.max(0,delta(d,S.departure))+' dias</b> até o embarque estimado</div></div><span class="hero-loc">'+ico('pin')+' Shanghai, China</span></section>';
 const stats=grid(stat('Inglês na semana',hours(m)+' h','Meta semanal de '+hours(weeklyGoal(S))+' h','book','rose')+stat('Tarefas de hoje',done+' / '+list.length,'Atividades concluídas','task','green')+stat('Reserva financeira',brl(amount),'Meta de '+brl(S.target),'wallet')+stat('Progresso da missão',overall+'%','Documentos, marcos e objetivos','target','green'),'metrics');
 const taskPreview=list.filter(t=>!S.checks[t.key]).slice(0,3);
 const panels=grid(panel('Mission Briefing',briefingList(briefings().slice(0,3)),navBtn('Ver briefing','Mission Briefing'),'flag')+panel('Meu Dia',taskPreview.map(t=>taskLine(t,false)).join('')||empty('Agenda concluída.'),navBtn('Abrir agenda','Meu Dia'),'sun'),'dashboard-grid');
 const counts=[
 ['Até o TOEFL',Math.max(0,delta(d,S.exam))+' dias'],['Até a graduação',Math.max(0,delta(d,S.graduation))+' dias'],['Inglês acumulado',hours(studied(S))+' h'],['Plano de inglês hoje',dailySum+' min'],['Consistência semanal',days(w,7).filter(x=>studied(S,x,x)>0).length+' / 7 dias'],['Tarefas concluídas',Object.entries(S.checks).filter(([k,v])=>v&&/^(custom-|d-|w-)/.test(k)).length],['Tarefas atrasadas',overdue(S,d).length],['Universidades pesquisadas',S.universities.filter(u=>u.status!=='A pesquisar'||u.verified).length],['Programas elegíveis',S.universities.filter(u=>u.status==='Elegível').length],['Candidaturas enviadas',admissions(S)],['Cartas de recomendação',S.letters.filter(x=>x.type==='Recomendação'&&['Concluída','Enviada'].includes(x.status)).length],['Documentos preparados',readyDocs(S)+' / '+S.docs.length]];
 const upcoming=eventsIn(d,offset(d,30)).slice(0,4);
 return hero+section('Visão da missão','<small>'+esc(fmt(d,{weekday:'long',day:'numeric',month:'long'}))+'</small>')+stats+panels+section('Evolução e consistência','<small>Últimos dias</small>'+periodSwitch())+grid(panel('Plano de estudos',studyChart(UI.period),'','bars')+panel('Consistência de estudo',heatmap(UI.period),'','grid'),'duo')+section('Preparação')+grid(panel('Habilidades de inglês',radar(),navBtn('TOEFL','TOEFL'))+panel('Reserva no período',financeTrend(UI.period),navBtn('Financeiro','Financeiro'))+panel('Próximos prazos',upcoming.map(e=>'<p>'+esc(fmt(e.date)+' · '+e.name)+'</p>').join('')||empty('Sem prazos nos próximos 30 dias.'),navBtn('Calendário','Calendário')),'triplets')+section('Indicadores da missão')+grid(counts.map(([k,v])=>stat(k,v,'Dados do planejamento')).join(''),'metrics')+section('Planejamento')+grid(panel('Tarefas por categoria',subjects.map(c=>{const n=S.tasks.filter(o=>o.category===c).length;return '<div class="spread"><small>'+esc(c)+'</small><b>'+n+'</b></div>'+bar(percent(n,S.tasks.length))}).join(''))+panel('Candidaturas por etapa',pipeline())+panel('Linha do tempo',nextMilestones())+panel('Riscos prioritários',riskSummary()),'duo');
}
function nextMilestones(){return '<div class="mini-timeline">'+S.milestones.filter(o=>!S.checks[o.id]&&o.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4).map(o=>'<p><small>'+esc(fmt(o.date))+'</small><br>'+esc(o.name)+'</p>').join('')+'</div>'}
function pipeline(){return ['Em pesquisa','Em preparação','Enviada','Entrevista','Aprovada','Reprovada'].map(s=>'<div class="spread"><small>'+s+'</small><b>'+S.applications.filter(o=>o.status===s).length+'</b></div>'+bar(percent(S.applications.filter(o=>o.status===s).length,S.applications.length))).join('')}
function riskSummary(){const risks=S.risks.filter(o=>severity(o)&&!['Mitigado','Encerrado'].includes(o.status)).sort((a,b)=>severity(b)-severity(a));return risks.slice(0,4).map(o=>'<p>'+esc(o.name)+' '+chip(severity(o)+'/9','red')+'</p>').join('')||empty('Avalie probabilidade e impacto no Risk Center para priorizar os riscos.')}
function startFocus(t){
 if(!S.focus)change(s=>{s.focus={name:t.name,key:t.key,date:today(),category:t.category,skill:t.skill||'Inglês geral',started:Date.now(),elapsed:0}},false);
 focusDialog();
}
const focusElapsed=f=>f.elapsed+(f.started?Math.max(0,Date.now()-f.started):0);
function clockText(ms){const sec=Math.floor(ms/1000);return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
function focusDialog(){const f=S.focus;if(!f)return;modal('Modo foco','<span class="eyebrow">'+esc(f.category||'Atividade')+'</span><h2>'+esc(f.name)+'</h2><div id="focus-clock" class="stat-val">'+clockText(focusElapsed(f))+'</div><div class="tools">'+btn(f.started?'Pausar':'Retomar',()=>{change(s=>{const x=s.focus;x.elapsed=focusElapsed(x);x.started=x.started?null:Date.now()},false);focusDialog()},'timer')+btn('Concluir e registrar',()=>{
 change(s=>{const x=s.focus;if(!x)return;const seconds=Math.floor(focusElapsed(x)/1000);if(seconds<1)throw Error('Inicie a atividade antes de registrar a sessão.');const entry={id:uid(),date:x.date,minutes:seconds/60,skill:x.skill,note:x.name,seconds};if(x.category==='Inglês')s.sessions.push(entry);else(s.focusLog??=[]).push(entry);s.checks[x.key]=true;s.checkDates[x.key]=today();s.focus=null},false);$('dialog').close();render();toast('Sessão registrada')
 },'check','primary')+'</div>')}
function dayPage(){
 const d=UI.day,list=agenda(S,d),late=overdue(S,d),done=list.filter(t=>S.checks[t.key]).length,j=S.journal[d]||{},hour=new Date().getHours();
 return stack(panel((hour<12?'Bom dia':hour<18?'Boa tarde':'Boa noite')+' · '+fmt(d,{weekday:'long',day:'numeric',month:'long'}),'<div class="spread"><div><b>'+done+' de '+list.length+' atividades concluídas</b><p class="sub">'+hours(studied(S,d,d))+' h de inglês registradas</p></div><div class="ring" style="--angle:'+percent(done,list.length)*3.6+'deg"><b>'+percent(done,list.length)+'%</b></div></div>',dateControl(d,x=>{UI.day=x;render()})),S.focus?panel('Foco em andamento',esc(S.focus.name),btn('Abrir cronômetro',focusDialog,'timer')):'',
 grid(panel('Agenda de inglês',list.filter(t=>t.category==='Inglês').map(t=>taskLine(t)).join('')||empty('Dia livre de inglês.'),btn('Ajustar rotina',routineDialog,'settings','small'))+panel('Prioridades e compromissos',list.filter(t=>t.category!=='Inglês').sort((a,b)=>Number(b.priority==='Alta')-Number(a.priority==='Alta')).map(t=>taskLine(t)).join('')||empty('Nenhum compromisso planejado.'),buttonNew('tasks',{date:d})),'duo'),
 late.length?panel('Atividades atrasadas',late.map(t=>taskLine(t)).join('')):'',
 panel('Registro do dia','<p>'+esc(j.mood||'Humor opcional')+' · '+esc(j.energy||'Energia opcional')+'</p><p>'+esc(j.reflection||'Registre um aprendizado ou uma dificuldade de hoje.')+'</p><p class="sub">Amanhã · '+esc(j.next||'Planejamento em aberto')+'</p>',btn('Escrever',()=>formDialog('Reflexão diária',[['mood','Humor'],['energy','Energia',['','Baixa','Média','Alta']],['reflection','Reflexão','long'],['next','Prioridades de amanhã','long']],j,v=>change(s=>{s.journal[d]=v},false)),'file','small')));
}
function routineDialog(index=weekday(UI.day)){
 const fields=S.routine[index].flatMap((_,i)=>[['name'+i,'Atividade '+(i+1),'text',true],['min'+i,'Minutos','integer',true],['skill'+i,'Área de inglês',studySkills]]);
 const values={capacity:S.availability[index]};S.routine[index].forEach(([name,min,skill],i)=>Object.assign(values,{['name'+i]:name,['min'+i]:min,['skill'+i]:skill}));
 formDialog('Rotina semanal · '+weekdays[index],[['capacity','Disponibilidade total do dia em minutos','integer',true],...fields],values,v=>{change(s=>{if(!(s.routineHistory||[]).some(h=>h.until===today()))(s.routineHistory??=[]).push({until:today(),routine:structuredClone(s.routine)});s.availability[index]=v.capacity;s.routine[index]=[0,1,2,3].map(i=>[v['name'+i],v['min'+i],v['skill'+i]])},false)},'<div class="filters">'+weekdays.map((day,i)=>btn(day,()=>routineDialog(i),'','small '+(i===index?'selected':''))).join('')+'</div>');
}
function newPost(date){
 editRecord('posts',null,{date,time:'12:00',brand:'Nottewear',channel:'Instagram',repeat:'Única'});
}
function publishingPage(){
 const week=UI.postWeek||monday(today());
 function showWeek(date){UI.postWeek=monday(date);render()}
 function postLine(post,date){
  const published=(post.published||[]).includes(date);
  function toggle(){change(s=>{
   const entry=s.posts.find(row=>row.id===post.id);
   const dates=entry.published||[];
   entry.published=dates.includes(date)?dates.filter(d=>d!==date):[...dates,date];
  })}
  return '<div class="item task-line"><input type="checkbox" aria-label="'+esc('Publicado · '+post.name)+'" '+(published?'checked':'')+action(toggle)+'><div class="grow"><b class="'+(published?'done':'')+'">'+esc(post.time+' · '+post.name)+'</b><small>'+esc([post.brand,post.channel,post.repeat].join(' · '))+'</small></div>'+editBtn('posts',post)+'</div>';
 }
 const calendar=days(week,7).map(date=>{
  const rows=S.posts.filter(post=>postOccurs(post,date)).sort((a,b)=>a.time.localeCompare(b.time,'pt-BR'));
  return panel(fmt(date,{weekday:'long',day:'numeric',month:'short'}),rows.map(post=>postLine(post,date)).join('')||empty('Nenhuma publicação programada.'),btn('Adicionar',()=>newPost(date),'plus','small'));
 });
 const navigation=btn('Anterior',()=>showWeek(offset(week,-7)))+btn('Esta semana',()=>showWeek(today()))+btn('Próxima',()=>showWeek(offset(week,7)))+dateControl(week,showWeek,'Escolher semana');
 const goals=S.postGoals.map(goal=>'<div class="item"><div class="grow"><b>'+esc(goal.name)+'</b><small>'+esc(goal.channel+' · '+goal.frequency)+'</small></div>'+editBtn('postGoals',goal)+'</div>').join('');
 return stack(section('Cronograma semanal de postagens',navigation),...calendar,
  panel('Frequência ideal de publicação',goals,buttonNew('postGoals')),
  panel('Metas mensais',grid([
   stat('Studio Horror','12 vídeos curtos','36 publicações nas 3 plataformas'),
   stat('Studio Horror','2 vídeos longos','Exclusivos para YouTube'),
   stat('Nottewear','16 posts no feed','8 Reels + 8 fotos ou carrosséis'),
   stat('Nottewear','60–90 Stories','Presença diária da marca')
  ].join(''))));
}
function weekPage(){
 const w=monday(UI.week),dates=days(w,7),plan=S.plans[w]||distribute(S,w),unplaced=S.weeklyItems.filter(o=>!plan[o.id]);
 return stack(panel('Planejamento da semana','<p class="sub">A distribuição reserva a rotina de inglês e as tarefas datadas. Atividades complementares entram conforme capacidade, prioridade e prazo.</p>',dateControl(w,d=>{UI.week=monday(d);render()},'Semana')),
 '<div class="tools">'+btn('Distribuir atividades',()=>{change(s=>{s.plans[w]=distribute(s,w,today()>w&&today()<=dates[6]?today():w)});toast('Distribuição semanal salva')},'calendar','primary')+btn('Editar disponibilidade e inglês',routineDialog,'settings')+'</div>',
 grid(dates.map(d=>panel(weekdays[weekday(d)]+' · '+fmt(d),'<small>'+sum(agenda(S,d),o=>o.minutes)+' / '+S.availability[weekday(d)]+' min planejados</small>'+agenda(S,d).map(t=>taskLine(t,false)).join(''),btn('Meu Dia',()=>{UI.day=d;go('Meu Dia')},'','small'))).join('')),
 unplaced.length?panel('Sem horário disponível',recordRows('weeklyItems',unplaced)):'',collection('weeklyItems','Atividades complementares'));
}
function tasksPage(){const d=today(),filter=UI.taskFilter;let rows=S.tasks;
 if(filter==='Atrasadas')rows=overdue(S,d);
 if(filter==='Hoje')rows=rows.filter(t=>occurs(t,d));
 if(filter==='Prioridade alta')rows=rows.filter(t=>t.priority==='Alta');
 return panel('Lista de tarefas',rows.map(t=>taskLine({...t,collection:'tasks',key:t.key||taskKey(t,occurs(t,d)?d:t.date)})).join('')||empty('Nenhuma tarefa neste filtro. Adicione uma atividade com data, duração e prioridade.'),selectControl(['Todas','Hoje','Atrasadas','Prioridade alta'],filter,v=>{UI.taskFilter=v;render()},'Filtro de tarefas')+buttonNew('tasks',{date:d}));}
