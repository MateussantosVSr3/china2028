'use strict';
const views={
 'Outras tarefas':publishingPage,
 Dashboard:dashboard,'Mission Briefing':()=>panel('Recomendações por prioridade',briefings().map(r=>'<div class="item">'+chip(['Alta','Média','Planejamento'][r.rank],['red','gold',''][r.rank])+'<div class="grow"><b>'+esc(r.title)+'</b><p class="sub">'+esc(r.body)+'</p></div>'+btn('Abrir',r.open,'arrow','small')+'</div>').join('')||empty('Nenhuma pendência nas regras atuais.')),
 'Meu Dia':dayPage,Semana:weekPage,Tarefas:tasksPage,Calendário:calendarPage,Cronograma:timelinePage,
 Inglês:englishPage,TOEFL:toeflPage,Fluency:fluencyPage,Vocabulário:()=>collection('vocab','Banco de vocabulário'),Flashcards:flashcards,'Diário de erros':()=>collection('errors','Diário de erros'),Simulados:()=>collection('scores','Histórico de simulados e avaliações'),Materiais:()=>panel('Biblioteca de materiais',S.materials.map(o=>'<div class="item"><div class="grow"><b>'+esc(o.name)+'</b><p>'+link(o.link,'Acessar material')+'</p></div>'+btn('Detalhes',()=>openRecord('materials',o),'','small')+'</div>').join(''),buttonNew('materials')),
 FIAP:fiapPage,Professores:professorsPage,Recomendações:()=>stack(panel('Apoio acadêmico',bar(percent(confirmed(S),S.recommendGoal))+'<p>'+confirmed(S)+' de '+esc(S.recommendGoal)+' professores confirmados.</p>',navBtn('Professores','Professores')),collection('letters','Cartas de recomendação',S.letters.filter(o=>o.type==='Recomendação'),{type:'Recomendação'},o=>go('Writing Studio',o.id))), 'Writing Studio':studio,Entrevistas:interviews,Portfólio:()=>collection('portfolio','Portfólio acadêmico'),
 'China Explorer':explorer,Universidades:universityPage,'Enciclopédia CSC':cscPage,Bolsas:()=>stack(panel('Editais monitorados','<p>Antes de marcar uma regra confirmada, registre a fonte oficial, o ano do edital e a data de verificação.</p>',navBtn('Enciclopédia CSC','Enciclopédia CSC')),collection('scholarships','Oportunidades de bolsa')),Candidaturas:()=>stack(panel('Progresso das candidaturas',pipeline()),collection('applications','Minhas candidaturas')),Documentação:()=>panel('Dossiê de candidatura','<p class="sub">Registre apenas o nome, o prazo e a situação. Guarde os arquivos originais em armazenamento privado.</p>'+bar(percent(readyDocs(S),S.docs.length))+listedChecks('docs',S.docs),buttonNew('docs')),Viagem:()=>collection('travel','Preparação da viagem'),
 Financeiro:finance,OKRs:()=>panel('Objetivos e resultados',listedChecks('okrs',S.okrs),buttonNew('okrs')),Riscos:riskCenter,Relatórios:reports,Conquistas:achievements,Anotações:libraryPage,Configurações:settings,Backup:backupPage,Exportação:exportPage,Aparência:()=>panel('Aparência do workspace','<div class="tools">'+['dark','light'].map(t=>btn(t==='dark'?'Tema escuro':'Tema claro',()=>change(s=>{s.theme=t}),'sun',S.theme===t?'selected':'')).join('')+btn(S.compact?'Expandir navegação':'Recolher navegação',()=>change(s=>{s.compact=!s.compact}),'panel')+'</div>')
};
const subtitles={Dashboard:'Seu planejamento de estudos e candidatura em um só lugar.',Semana:'Rotina de inglês e compromissos de segunda a domingo.','Mission Briefing':'Prioridades calculadas a partir dos seus registros.',FIAP:'Final Year Strategy',Riscos:'Risk Center',Inglês:'English Academy',Professores:'CRM acadêmico'};
function navLink(p){return '<button class="nav-link '+(p===page?'active':'')+'" '+(p===page?'aria-current="page"':'')+' title="'+esc(p)+'"'+action(()=>go(p))+'>'+ico(icons[pages.indexOf(p)])+'<span>'+esc(p)+'</span></button>'}
function render(){
 if(!S)return;actions.clear();document.body.classList.toggle('light',S.theme==='light');document.body.classList.toggle('compact',S.compact);document.title=page+' · CHINA 2028';
 const top=$('nav').scrollTop;
 $('side-search').innerHTML='<button class="search-btn" title="Buscar · Ctrl K"'+action(palette)+'>'+ico('search')+'<span>Buscar</span><kbd>Ctrl K</kbd></button>';
 const navGroups=S.favorites.length?{'Favoritos':S.favorites.filter(p=>pages.includes(p)),...groups}:groups;
 $('nav').innerHTML=Object.entries(navGroups).map(([g,items])=>{const collapsed=S.collapsed.includes(g);return '<button class="group-title" aria-label="'+esc(g)+'" aria-expanded="'+!collapsed+'"'+action(()=>change(s=>{s.collapsed=collapsed?s.collapsed.filter(v=>v!==g):[...s.collapsed,g]}))+'><span>'+esc(g)+'</span>'+ico(collapsed?'right':'chev')+'</button>'+(collapsed?'':items.map(navLink).join(''))}).join('');$('nav').scrollTop=top;
 $('side-footer').innerHTML='<button class="nav-link" title="Alternar largura da navegação"'+action(()=>{if(matchMedia('(max-width:820px)').matches)mobileMenu();else change(s=>{s.compact=!s.compact})})+'>'+ico('panel')+'<span>Recolher menu</span></button>';
 $('top').innerHTML='<div class="crumb">'+btn('',mobileMenu,'menu','ghost icon mobile-menu','Abrir navegação')+ico('panel')+'<span>'+esc(groupOf(page))+'</span>'+ico('right')+'<b>'+esc(page)+'</b></div><div class="tools"><small class="top-date">'+esc(fmt(today(),{weekday:'short',day:'numeric',month:'short'}))+'</small>'+ib(S.favorites.includes(page)?'Remover página favorita':'Favoritar página',()=>change(s=>{s.favorites=s.favorites.includes(page)?s.favorites.filter(p=>p!==page):[...s.favorites,page]}),'star')+ib('Alternar tema',()=>change(s=>{s.theme=s.theme==='dark'?'light':'dark'}),'sun')+'</div>';
 const otherTasks=page==='Dashboard'||page==='Tarefas'?navBtn('Outras tarefas','Outras tarefas'):'';
 const quick=page==='Outras tarefas'?btn('Adicionar publicação',()=>newPost(UI.postWeek||monday(today())),'plus','primary'):otherTasks+btn('Ações rápidas',quickActions,'plus','primary');
 const head='<div class="page-head"><div><span class="eyebrow">'+esc(groupOf(page))+'</span><h1>'+esc(page)+'</h1>'+(subtitles[page]?'<p class="sub">'+esc(subtitles[page])+'</p>':'')+'</div><div class="tools">'+(S.focus?btn('Foco ativo',focusDialog,'timer','small'):'')+quick+'</div></div>';
 $('main').innerHTML=head+views[page]();
 if($('restore'))$('restore').onchange=e=>restoreFile(e.target.files[0]);
}
function mobileMenu(){const on=document.body.classList.toggle('menu-open');$('backdrop').hidden=!on}
function quickActions(){modal('Ações rápidas','<div class="stack">'+[['Nova tarefa','tasks','task'],['Registrar sessão de inglês','sessions','timer'],['Adicionar compromisso FIAP','academic','cap'],['Registrar movimentação','money','wallet'],['Criar anotação','library','book']].map(([label,k,i])=>btn(label,()=>editRecord(k),i)).join('')+btn('Abrir Meu Dia',()=>{UI.day=today();go('Meu Dia')},'sun')+'</div>')}
const normalized=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function palette(){
 modal('Buscar no Mission Control','<label class="field">Páginas, tarefas, registros e anotações<input id="query" type="search" autocomplete="off" placeholder="Buscar por palavra ou assunto"></label><div id="results"></div>');
 function update(){const term=normalized($('query').value.trim());const hits=pages.filter(p=>normalized(p).includes(term)).map(p=>[p,groupOf(p),()=>go(p)]);
 if(term)for(const [k,destination] of Object.entries(pageCollections)){for(const o of S[k])if(Object.values(o).some(v=>['string','number'].includes(typeof v)&&normalized(v).includes(term)))hits.push([recordTitle(o),destination,()=>{if(k==='contacts'||k==='letters'||k==='cities')go(destination,o.id);else{go(k==='guides'?o.section:destination);openRecord(k,o)}}])}
 $('results').innerHTML=hits.slice(0,70).map(([label,kind,fn])=>'<button class="palette-result"'+action(fn)+'><span>'+esc(label)+'</span><small>'+esc(kind)+'</small></button>').join('')||empty('Nenhum resultado. Tente parte do nome.')}
 $('query').oninput=update;update();$('query').focus();
}
function route(){let parts=[];try{parts=location.hash.slice(1).split('/').map(decodeURIComponent)}catch{}page=pages.includes(parts[0])?parts[0]:'Dashboard';detail=parts[1]||null;document.body.classList.remove('writing-focus');UI.writingSnapshot=null;render()}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-act]');if(el){const fn=actions.get(el.dataset.act);if(fn)guard(fn)}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&S){e.preventDefault();palette()}
 if(e.key==='Escape'&&document.body.classList.contains('menu-open'))mobileMenu();
 if(e.target.closest?.('svg [role=button]')&&[' ','Enter'].includes(e.key)){e.preventDefault();guard(actions.get(e.target.closest?.('[data-act]').dataset.act))}
 if($('dialog').open&&$('query')&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){const items=[...$('results').querySelectorAll('button')];if(!items.length)return;const i=items.indexOf(document.activeElement);if(e.key==='Enter'&&i<0){e.preventDefault();items[0].click()}else if(e.key!=='Enter'){e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()}}
});
$('backdrop').onclick=mobileMenu;
window.addEventListener('popstate',route);
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue&&S){if($('dialog').open||document.activeElement?.isContentEditable){toast('Dados atualizados em outra aba. Recarregue para editar.');return}guard(()=>{S=migrate(validBackup(JSON.parse(e.newValue)));rawSaved=e.newValue;render()})}});
setInterval(()=>{if($('focus-clock')&&S?.focus)$('focus-clock').textContent=clockText(focusElapsed(S.focus));if($('practice-clock'))$('practice-clock').textContent=clockText(Date.now()-Number($('practice-clock').dataset.start));if(S&&UI.lastDay!==today()){const old=UI.lastDay;UI.lastDay=today();if(old&&UI.day===old)UI.day=today();if(old&&!$('dialog').open&&!document.activeElement?.isContentEditable)render()}},1000);
try{
 rawSaved=localStorage.getItem(KEY);const raw=rawSaved??localStorage.getItem(OLD_KEY);
 const previous=raw===null?null:JSON.parse(raw);
 const state=migrate(previous);
 if(rawSaved===null||!previous?.planStartUpdated)persist(state);else S=state;
 queueCloudSync();
 route();
}catch(e){
 $('main').innerHTML='<h1>Recuperação do planejamento</h1><p>'+esc(e.message)+'</p><p>Os dados originais continuam no navegador. Exporte uma cópia para recuperação.</p>'+btn('Salvar dados originais',()=>download('china2028-recuperacao.json',localStorage.getItem(KEY)??localStorage.getItem(OLD_KEY)??'','application/json'));
}
if(['https:','http:'].includes(location.protocol)){
 const manifest=document.createElement('link');manifest.rel='manifest';manifest.href='manifest.webmanifest';document.head.append(manifest);
 if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>toast('O navegador não habilitou o modo offline.'));
}
