'use strict';
function financeTrend(n){
 const start=offset(today(),1-n),points=Array.from({length:7},(_,i)=>{const d=offset(start,Math.round(i*(n-1)/6));return [d,balance(S,d)]});
 const values=points.map(p=>p[1]),min=Math.min(0,...values),max=Math.max(min+1,...values);
 const coords=values.map((v,i)=>[12+i*46,77-(v-min)/(max-min)*62]);
 return '<svg viewBox="0 0 300 90" width="100%" role="img" aria-label="'+esc(points.map(p=>fmt(p[0])+' '+brl(p[1])).join(', '))+'"><path d="M10 17h280 M10 47h280 M10 77h280" stroke="var(--line)" fill="none"/><polyline points="'+coords.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="var(--green)" stroke-width="2"/>'+coords.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="var(--green)"><title>'+esc(fmt(points[i][0])+' · '+brl(values[i]))+'</title></circle>').join('')+'</svg><div class="spread"><small>'+esc(fmt(start))+'</small><small>'+esc(brl(values.at(-1)))+'</small></div>';
}
const monthIndex=d=>Number(d.slice(0,4))*12+Number(d.slice(5,7));
function finance(){
 const cash=balance(S),months=Math.max(0,monthIndex(S.departure)-monthIndex(today())),month=today().slice(0,7),entries=S.money.filter(o=>o.date.startsWith(month));
 const scenario=[['Conservador',S.conservative],['Realista',100],['Otimista',S.optimistic]];
 const convert=()=>formDialog('Converter moedas',[['amount','Quantia','amount',true],['from','De',['BRL','CNY','USD']],['to','Para',['CNY','USD','BRL']],['date','Cotação até','date',true]],{date:today()},v=>{
 const rate=c=>c==='BRL'?{rate:1,date:v.date}:S.rates.filter(o=>o.currency===c&&o.date<=v.date).sort((a,b)=>b.date.localeCompare(a.date))[0];
 const a=rate(v.from),b=rate(v.to);if(!a||!b)throw Error('Cadastre uma cotação para as moedas e a data selecionadas.');
 UI.conversion=(v.amount*a.rate/b.rate).toLocaleString('pt-BR',{style:'currency',currency:v.to})+' · '+v.amount+' '+v.from+' · cotações de '+fmt(a.date)+' e '+fmt(b.date);
 });
 return stack(grid(stat('Saldo atual',brl(cash),'Aportes menos despesas','wallet')+stat('Meta de reserva',brl(S.target),'Restante · '+brl(Math.max(0,S.target-cash)),'target')+stat('Economia no mês',brl(sum(entries,o=>o.type==='Despesa'?-o.amount:o.amount)),'Plano mensal · '+brl(S.goal),'chart'),'triplets'),
 grid(panel('Evolução da reserva',financeTrend(UI.period),periodSwitch())+panel('Projeção até o embarque','<small>'+months+' aportes mensais futuros · sem rendimento ou inflação</small>'+scenario.map(([label,p])=>'<div class="item"><div class="grow"><b>'+label+'</b><small>'+p+'% do aporte planejado</small></div>'+brl(cash+months*S.goal*p/100)+'</div>').join(''),navBtn('Ajustar','Configurações')),'duo'),
 panel('Orçamento por categoria',costs.map(c=>{const planned=sum(S.budgets.filter(o=>o.category===c),o=>o.amount),spent=sum(S.money.filter(o=>o.category===c&&o.type==='Despesa'),o=>o.amount);return '<div class="spread"><span>'+esc(c)+'</span><small>'+brl(spent)+' / '+brl(planned)+'</small></div>'+bar(percent(spent,planned),'gold')}).join(''),buttonNew('budgets')),panel('Evolução mensal',monthlyCashFlow()),collection('budgets','Valores planejados'),collection('money','Histórico de movimentações',[...S.money].sort((a,b)=>b.date.localeCompare(a.date)),{},o=>openRecord('money',o)),
 panel('Conversão manual','<p>'+esc(UI.conversion||'Use a última taxa cadastrada até a data escolhida. Cada cotação expressa reais por unidade da moeda.')+'</p>',btn('Converter',convert,'wallet','small')),collection('rates','Histórico de câmbio'));
}
function riskCenter(){
 const cells=['Alta','Média','Baixa'].flatMap(p=>['Baixo','Médio','Alto'].map(i=>{const list=S.risks.filter(o=>o.prob===p&&o.impact===i&&!['Mitigado','Encerrado'].includes(o.status));return '<div><small>'+p+' × '+i+'</small><strong>'+list.length+'</strong>'+list.map(o=>btn(o.name,()=>openRecord('risks',o),'','textbtn')).join('')+'</div>'})).join('');
 return stack(panel('Matriz de riscos','<p class="sub">Probabilidade × impacto · riscos abertos ou monitorados</p><div class="matrix">'+cells+'</div><p class="sub">'+S.risks.filter(o=>!severity(o)).length+' riscos aguardam avaliação.</p>'),panel('Prioridades',riskSummary()),collection('risks','Registro e contingências'));
}
function bounds(period,d){
 if(period==='Semanal'){const a=monday(d);return [a,offset(a,6)]}
 const x=asDate(d),months=period==='Mensal'?1:3;x.setDate(1);if(months===3)x.setMonth(Math.floor(x.getMonth()/3)*3);const a=localDate(x);x.setMonth(x.getMonth()+months);x.setDate(0);return [a,localDate(x)];
}
function reportData(period,d){
 const [a,b]=bounds(period,d),cut=b<today()?b:today(),seen=x=>between(x,a,b),r=S.reviews.filter(x=>seen(x.date));
 const late=overdue(S,offset(cut,0)).filter(t=>seen(t.occurrence));
 const actual=studied(S,a,b),goal=sum(days(a,delta(a,b)+1),x=>sum(routineFor(S,x),y=>y[1]));
 const finished=Object.entries(S.checks).filter(([k,on])=>on&&seen(S.checkDates[k]||k.match(/\d{4}-\d{2}-\d{2}/)?.[0]||''));
 const score=S.scores.filter(x=>seen(x.date)).sort((a,b)=>a.date.localeCompare(b.date)),scores=score.filter(x=>!x.legacyScale);
 const entries=S.money.filter(o=>seen(o.date)),academic=S.academic.filter(o=>seen(o.updated||o.date));
 const fields=[['Inglês estudado',hours(actual)+' h / '+hours(goal)+' h planejadas'],['Execução do plano',percent(actual,goal)+'%'],['Tarefas concluídas',String(finished.filter(([k])=>/^(d-|w-|custom-)/.test(k)).length)],['Tarefas do período ainda atrasadas',String(late.length)],['Evolução do inglês',scores.length?scores[0].score+' → '+scores.at(-1).score+' (escala 1–6)':'Sem avaliação datada na escala atual'],['Universidades verificadas',String(S.universities.filter(o=>seen(o.verified)).length)],['Interações acadêmicas',String(S.interactions.filter(o=>seen(o.date)).length)],['Documentos preparados',String(finished.filter(([k])=>S.docs.some(x=>x.id===k)).length)],['FIAP',academic.length+' registros com atividade'],['Fluxo financeiro',brl(sum(entries,o=>o.type==='Despesa'?-o.amount:o.amount))],['OKRs concluídos',String(finished.filter(([k])=>S.okrs.some(o=>o.id===k)).length)],['Riscos com atualização',String(S.risks.filter(o=>(o.history||[]).some(h=>seen(h.date))).length)],['Dificuldades',score.map(o=>o.difficulty).filter(Boolean).join(' · ')||'Sem registro no período'],['Prioridades registradas',r.map(o=>o.next).filter(Boolean).join(' · ')||'Sem prioridades registradas'],['Marcos seguintes',S.milestones.filter(o=>o.date>b&&!S.checks[o.id]).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3).map(x=>x.name).join(' · ')||'Sem marcos'],['Progresso geral hoje',progress(S)+'%']];
 if(period==='Trimestral')fields.push(['Instituições favoritas atuais',S.universities.filter(x=>x.favorite).map(x=>x.name).join(' · ')||'Nenhuma'],['Orçamento total planejado',brl(sum(S.budgets,o=>o.amount))],['Meta TOEFL atual',String(S.band)]);
 return {a,b,fields,reflections:r};
}
function reports(){
 const {a,b,fields,reflections}=reportData(UI.report,UI.reportDate);
 const exportReport=()=>download('revisao-'+a+'.txt',['CHINA 2028 · Revisão '+UI.report,a+' — '+b,...fields.map(([k,v])=>k+' · '+v),...reflections.map(r=>r.date+' · '+r.note)].join('\n'));
 return stack(panel('Revisão '+UI.report.toLowerCase(),'<div class="filters">'+selectControl(['Semanal','Mensal','Trimestral'],UI.report,v=>{UI.report=v;render()},'Período')+dateControl(UI.reportDate,d=>{UI.reportDate=d;render()})+'</div><p>'+fmt(a)+' — '+fmt(b,{day:'numeric',month:'long',year:'numeric'})+'</p><p class="sub">O plano de estudo usa a rotina configurada. Conclusões antigas sem data identificável ficam fora das contagens por período.</p>',btn('Exportar relatório',exportReport,'file','small')),
 grid(fields.map(([k,v])=>panel(k,'<p>'+esc(v)+'</p>')).join(''),'triplets'),collection('reviews','Reflexões do período',reflections,{date:UI.reportDate,period:UI.report}));
}
function achievements(){
 const ss=[...S.sessions].filter(o=>o.minutes>0&&isDate(o.date)).sort((a,b)=>a.date.localeCompare(b.date)),ds=[...new Set(ss.map(o=>o.date))];let streak=0,consistent='',hundred='',minutes=0;
 ds.forEach((d,i)=>{streak=i&&delta(ds[i-1],d)===1?streak+1:1;if(streak===7&&!consistent)consistent=d});ss.forEach(o=>{minutes+=Number(o.minutes);if(!hundred&&minutes>=6000)hundred=o.date});
 const data=[['First Step','Primeira sessão de inglês',ss[0]?.date],['Consistency','Sete dias consecutivos de estudo',consistent],['100 Hours','Cem horas de inglês',hundred],['Academic Network',S.recommendGoal+' professores com apoio confirmado',confirmed(S)>=S.recommendGoal],['English Milestone','Meta geral de inglês atingida',S.scores.find(o=>!o.legacyScale&&+o.score>=S.band)?.date],['Application Ready','Documentação preparada',S.docs.length>0&&readyDocs(S)===S.docs.length],['First Application','Primeira candidatura enviada',admissions(S)>0],['Scholarship Awarded','Bolsa conquistada',S.awards.scholarship],['China 2028','Embarque realizado',S.awards.departed]];
 const add=()=>formDialog('Registrar conquista pessoal',[['kind','Conquista',['Bolsa conquistada','Embarque realizado']],dateField],{},v=>{if(v.date>today())throw Error('Informe a data de realização.');change(s=>{s.awards[v.kind==='Bolsa conquistada'?'scholarship':'departed']=v.date},false)});
 return stack(panel('Galeria de conquistas','<p>'+data.filter(x=>x[2]).length+' de '+data.length+' marcos alcançados.</p>',btn('Registrar conquista',add,'flag','small')),grid(data.map(([title,desc,ok])=>panel(title,'<p>'+esc(desc)+'</p>',chip(ok?'Alcançada':'Em preparação',ok?'green':''),'star')).join(''),'triplets'),panel('Linha do tempo',data.filter(x=>isDate(x[2])).sort((a,b)=>a[2].localeCompare(b[2])).map(x=>'<div class="item"><small>'+esc(fmt(x[2]))+'</small><b>'+esc(x[0])+'</b></div>').join('')||empty('As conquistas datadas aparecerão aqui.')));
}
function libraryPage(){
 const folders=['Todas','Favoritas',...new Set(S.library.map(x=>x.folder).filter(Boolean))];const rows=S.library.filter(o=>UI.noteFolder==='Todas'||(UI.noteFolder==='Favoritas'?o.favorite:o.folder===UI.noteFolder));
 return stack(panel('Biblioteca pessoal','<p class="sub">Organize textos por pasta e tags. Use a busca global para localizar trechos e registros vinculados.</p>',selectControl(folders,UI.noteFolder,v=>{UI.noteFolder=v;render()},'Pasta')+buttonNew('library')),grid(rows.map(o=>panel(o.name,'<p>'+esc(o.note||'')+'</p><p>'+esc(o.tags||'')+'</p><small>'+esc([o.folder,o.updated&&'Atualizada em '+o.updated].filter(Boolean).join(' · '))+'</small>'+(o.related?'<div>'+btn('Abrir anotação vinculada',()=>{const n=S.library.find(x=>x.id===o.related);if(n)openRecord('library',n)},'arrow','textbtn')+'</div>':''),btn('Abrir',()=>openRecord('library',o),'','small'))).join('')||empty('Adicione uma anotação para começar sua biblioteca.')));
}
function settings(){
 const fields=[['title','Nome do projeto','text',true],['objective','Objetivo principal','text',true],['departure','Embarque estimado','date',true],['exam','TOEFL estimado','date',true],['graduation','Graduação estimada','date',true],['fiapCutoff','Alerta FIAP antes de','date',true],['planStart','Início do planejamento','date',true],['planEnd','Fim do planejamento','date',true],['goal','Aporte mensal em BRL','amount',true],['target','Reserva desejada em BRL','amount',true],['recommendGoal','Meta de recomendantes','integer',true],['conservative','Cenário conservador (% do aporte)','amount',true],['optimistic','Cenário otimista (% do aporte)','amount',true]];
 return stack(panel('Preferências da missão',fields.map(([k,l])=>'<div class="spread item"><span>'+esc(l)+'</span><b>'+esc(S[k])+'</b></div>').join(''),btn('Editar planejamento',()=>formDialog('Planejamento pessoal',fields,S,v=>{if(v.planEnd<v.planStart)throw Error('O fim deve ser posterior ao início.');change(s=>Object.assign(s,v),false)}),'settings','small')),panel('Rotina e metas','<div class="tools">'+btn('Rotina semanal',routineDialog,'calendar')+btn('Metas de inglês',englishSettings,'book')+btn('Compatibilidade',fitWeights,'bank')+'</div>'));
}
function backupPage(){
 return stack(cloudPanel(),panel('Backup completo','<p>O planejamento é salvo neste navegador e endereço. O backup JSON contém seus registros em texto legível. Guarde-o em local privado. Mantenha passaportes, históricos, senhas e cartas confidenciais fora do aplicativo.</p><p>Ao mudar de dispositivo ou endereço, exporte aqui e importe no destino. A restauração substitui a base após sua confirmação.</p><div class="tools">'+btn('Exportar JSON',()=>download('china2028-'+today()+'.json',JSON.stringify(S,null,2),'application/json'),'file','primary')+'<label class="field">Restaurar backup <input id="restore" type="file" accept=".json,application/json"></label></div>'));
}
async function restoreFile(file){if(!file)return;try{const next=migrate(validBackup(JSON.parse(await file.text())));modal('Restaurar backup?','<p>O arquivo contém '+next.tasks.length+' tarefas pessoais, '+next.sessions.length+' sessões e '+next.universities.length+' universidades. Sua base atual será substituída.</p><div class="tools">'+btn('Exportar base atual',()=>download('antes-da-restauracao.json',JSON.stringify(S,null,2),'application/json'))+btn('Cancelar',()=>$('dialog').close())+btn('Restaurar',()=>{persist(next);$('dialog').close();render();toast('Backup restaurado')},'check','primary')+'</div>')}catch(e){modal('Backup inválido','<p>'+esc(e.message)+'</p>')}}
function exportPage(){return stack(backupPage(),panel('Eventos e relatórios','<div class="tools">'+btn('Cronograma completo em ICS',()=>download('china2028.ics',icsText(eventsIn(S.planStart,S.planEnd)),'text/calendar'),'calendar')+navBtn('Relatórios por período','Relatórios')+'</div>'))}

function monthlyCashFlow(){
 const keys=[...new Set(S.money.map(o=>o.date.slice(0,7)))].sort().slice(-12);
 if(!keys.length)return empty('Os aportes e as despesas formarão o histórico mês a mês.');
 return '<div class="scroll"><table class="data-table"><thead><tr><th>Mês</th><th>Aportes</th><th>Despesas</th><th>Saldo ao fim do mês</th></tr></thead><tbody>'+keys.map(m=>{const records=S.money.filter(o=>o.date.startsWith(m));return '<tr><td>'+esc(m)+'</td><td>'+brl(sum(records.filter(o=>o.type==='Aporte'),o=>o.amount))+'</td><td>'+brl(sum(records.filter(o=>o.type==='Despesa'),o=>o.amount))+'</td><td>'+brl(balance(S,m+'-31'))+'</td></tr>'}).join('')+'</tbody></table></div>';
}
