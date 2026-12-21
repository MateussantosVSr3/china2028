'use strict';
function englishSettings(){
 const fs=[['level','Nível atual informado'],['desired','Nível desejado'],['band','Meta TOEFL geral','band',true],...skills.map((s,i)=>['s'+i,'Meta de '+s,'band',true])];
 const values={...S};S.skillTargets.forEach((v,i)=>values['s'+i]=v);
 formDialog('Metas de inglês',fs,values,v=>change(s=>{s.level=v.level;s.desired=v.desired;s.band=v.band;s.skillTargets=skills.map((_,i)=>v['s'+i])},false));
}
function englishPage(){
 const completed=S.course.filter(o=>o.status==='Concluído').length,last=latestScore(),actual=skills.filter(k=>last?.[k]);
 const sorted=[...actual].sort((a,b)=>last[b]-last[a]);
 return stack(grid(stat('Nível atual',S.level||'A definir','Destino · '+(S.desired||'A definir'),'book')+stat('Inglês estudado',hours(studied(S))+' h',S.sessions.length+' sessões','timer','green')+stat('Meta TOEFL',S.band,'Escala 1–6','target')+stat('Fluency',completed+' / '+S.course.length,'Itens concluídos','layers'),'metrics'),
 grid(panel('Evolução por habilidade',radar()+'<p class="sub">'+esc(sorted.length?'Melhor resultado registrado · '+sorted[0]+'. Revisar · '+(sorted.filter(k=>last[k]<S.skillTargets[skills.indexOf(k)]).join(', ')||'metas atingidas'):'Cadastre notas por habilidade para orientar sua revisão.')+'</p>',btn('Ajustar metas',englishSettings,'settings','small'))+panel('Horas planejadas e realizadas',studyChart(UI.period),periodSwitch()),'duo'),panel('Consistência',heatmap()),panel('Histórico por habilidade',S.scores.some(o=>!o.legacyScale)?'<div class="scroll"><table class="data-table"><thead><tr>'+['Avaliação',...skills,'Geral'].map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+[...S.scores].filter(o=>!o.legacyScale).sort((a,b)=>a.date.localeCompare(b.date)).map(o=>'<tr><td>'+esc(fmt(o.date))+'</td>'+[...skills,'score'].map(k=>'<td>'+esc(o[k]||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':empty('Os próximos diagnósticos vão compor o histórico por habilidade.')),collection('sessions','Histórico de sessões',[...S.sessions].sort((a,b)=>b.date.localeCompare(a.date))),collection('scores','Avaliações e diagnósticos'));
}
function toeflPage(){
 const structure=[['Reading','Completar palavras e interpretar textos cotidianos e acadêmicos.','30 min','Treine inferência e registre o trecho que sustenta cada resposta.'],['Listening','Selecionar respostas e compreender conversas, avisos e exposições.','29 min','Anote a ideia central antes dos detalhes.'],['Writing','Construir frases, escrever um e-mail e participar de discussão acadêmica.','23 min','Revise clareza, organização e adequação ao destinatário.'],['Speaking','Repetir enunciados e responder a uma entrevista.','8 min','Pratique repetição com ritmo e responda com exemplos próprios.']];
 const last=latestScore();
 return stack(grid(stat('Até a prova',Math.max(0,delta(today(),S.exam))+' dias',fmt(S.exam),'calendar')+stat('Meta geral',S.band,'Escala atual de 1 a 6','target')+stat('Última avaliação',last?.score||'—',last?fmt(last.date):'Diagnóstico pendente','bars'),'triplets'),
 panel('TOEFL iBT · edição de 2026','<p>A partir de 21 de janeiro de 2026, a ETS usa notas de 1 a 6 em intervalos de meio ponto. A nota geral é a média das quatro seções arredondada ao meio ponto. Durante dois anos de transição, o relatório também inclui uma nota geral comparável de 0 a 120.</p><p class="sub">Tempos-base aproximados. O formato adaptativo pode alterar duração e número de itens. A ETS orienta reservar cerca de duas horas.</p><p>'+link(official.ets,'ETS · estrutura e escala, consultadas em 07/12/2026')+'</p>'),
 grid(structure.map(([name,desc,time,exercise])=>panel(name,'<p>'+desc+'</p><p class="sub">'+exercise+'</p>',chip(time))).join(''),'duo'),
 panel('Metas por habilidade',skills.map((k,i)=>'<div class="item"><b class="grow">'+k+'</b>'+esc(last?.[k]||'—')+' / '+esc(S.skillTargets[i])+'</div>').join(''),btn('Ajustar metas',englishSettings,'settings','small')),collection('phases','Fases de preparação'),collection('scores','Simulados e planos de revisão'));
}
function fluencyPage(){return stack(panel('Percurso do curso','<p>Cadastre os módulos e as unidades do seu curso. Vincule cada aula ao item anterior pelo campo “Pertence a”.</p>'+bar(percent(S.course.filter(o=>o.status==='Concluído').length,S.course.length))),collection('course','Módulos, unidades e aulas'))}
function flashcards(){
 const due=S.vocab.filter(o=>!o.next||o.next<=today()).sort((a,b)=>(a.next||'').localeCompare(b.next||'')),word=due[0];
 if(!word)return panel('Revisão espaçada',empty(S.vocab.length?'Revisão concluída. Próxima data · '+fmt([...S.vocab].sort((a,b)=>String(a.next).localeCompare(String(b.next)))[0].next):'Cadastre sua primeira palavra para iniciar a revisão.'),navBtn('Vocabulário','Vocabulário'));
 const rate=right=>{change(s=>{s.vocab[s.vocab.findIndex(o=>o.id===word.id)]=reviewWord(word,right,today())},false);UI.flash=false;render()};
 return panel('Revisão espaçada','<span class="eyebrow">'+due.length+' para revisar</span><div class="stat-val">'+esc(word.word)+'</div><p class="sub">'+esc(word.pronunciation||word.category||'')+'</p>'+(UI.flash?'<p>'+esc(word.meaning)+'</p><p>'+esc(word.example)+'</p><div class="tools">'+btn('Revisar novamente',()=>rate(false))+btn('Acertei',()=>rate(true),'check','primary')+'</div>':btn('Revelar tradução',()=>{UI.flash=true;render()},'book','primary')));
}
function fiapPage(){
 const grades=S.academic.filter(o=>o.kind==='Disciplina'&&o.grade!==undefined&&o.grade!==''),pending=S.academic.filter(o=>o.status!=='Concluído'&&o.date&&o.date<S.fiapCutoff);
 return stack(grid(stat('Graduação',Math.max(0,delta(today(),S.graduation))+' dias',fmt(S.graduation),'cap')+stat('Média simples',grades.length?(sum(grades,o=>o.grade)/grades.length).toFixed(1):'—',grades.length+' disciplinas com nota','bars')+stat('Rede acadêmica',confirmed(S)+' / '+S.recommendGoal,'Apoios confirmados','people'),'triplets'),
 panel('Antes do encerramento acadêmico','<p class="sub">Ponto de controle · '+fmt(S.fiapCutoff,{day:'numeric',month:'long',year:'numeric'})+'</p>'+recordRows('academic',pending),navBtn('Ajustar data','Configurações')),
 collection('academic','FIAP — Final Year Strategy'),panel('Portfólio e rede','<div class="tools">'+navBtn('Abrir portfólio','Portfólio')+navBtn('Gerenciar professores','Professores')+'</div>'));
}
function professorsPage(){
 const o=S.contacts.find(x=>x.id===detail);
 if(!o)return collection('contacts','Rede acadêmica',S.contacts,{},x=>go('Professores',x.id));
 const history=S.interactions.filter(x=>x.contact===o.id).sort((a,b)=>b.date.localeCompare(a.date));
 return stack(panel(o.name,'<p>'+esc([o.role,o.specialty,o.email].filter(Boolean).join(' · '))+'</p><p>'+chip(o.status||'Identificado')+'</p><p class="sub">Último contato · '+esc(o.last||'Sem registro')+'　Próximo · '+esc(o.next||'A definir')+'</p><p>'+esc(o.projects||'')+'</p><p>'+esc(o.papers||'')+'</p><p>'+esc(o.note||'')+'</p>',btn('Rede',()=>go('Professores'),'people','small')+editBtn('contacts',o)+btn('Excluir',()=>removeRecord('contacts',o),'','small danger')),
 collection('interactions','Histórico de interações',history,{contact:o.id}),collection('letters','Cartas relacionadas',S.letters.filter(l=>l.contact===o.id||l.person===o.name),{contact:o.id,type:'Recomendação'}),
 panel('Recommendation Kit','<p class="sub">Registre referências aos materiais que você enviará. O professor redige e envia a carta confidencial pelo canal da instituição.</p>'+kitLabels.map((l,i)=>'<div class="item"><b class="grow">'+esc(l)+'</b>'+esc(o['kit'+i]||'Pendente')+'</div>').join(''),editBtn('contacts',o)),
 panel('Modelos de mensagem',Object.entries(messageTemplates).map(([k,v])=>'<details><summary>'+esc(k)+'</summary><p>'+esc(v.replaceAll('[nome]',o.name))+'</p></details>').join('')));
}
const cleanRich=html=>{const template=document.createElement('template');template.innerHTML=html||'';
 const safe=node=>{if(node.nodeType===3)return esc(node.textContent);if(node.nodeType!==1)return '';const tag=node.tagName.toLowerCase();if(['style','script'].includes(tag))return '';if(tag==='br')return '<br>';const children=Array.from(node.childNodes,safe).join('');return ['p','div','b','strong','i','em','u','ul','ol','li','h2','h3','blockquote'].includes(tag)?'<'+tag+'>'+children+'</'+tag+'>':children};
 return Array.from(template.content.childNodes,safe).join('');
};
const wordCount=text=>String(text||'').trim().split(/\s+/u).filter(Boolean).length;
function studio(){
 const o=S.letters.find(l=>l.id===detail);
 if(!o)return collection('letters','Documentos de escrita',S.letters,{},x=>go('Writing Studio',x.id));
 const readonly=o.type==='Recomendação',versionCount=(o.versions||[]).length;
 const toolbar=readonly?'':btn('Negrito',()=>formatText('bold'),'','small')+btn('Itálico',()=>formatText('italic'),'','small')+btn('Lista',()=>formatText('insertUnorderedList'),'','small');
 queueMicrotask(()=>{const el=$('editor');if(!el)return;
 el.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};el.ondrop=e=>e.preventDefault();
 el.oninput=()=>guard(()=>{const text=el.innerText,html=cleanRich(el.innerHTML);change(s=>{const x=s.letters.find(v=>v.id===o.id);if(!UI.writingSnapshot||UI.writingSnapshot!==o.id){if(x.text)(x.versions??=[]).push({date:today(),text:x.text,html:x.html||''});UI.writingSnapshot=o.id}Object.assign(x,{text,html,updated:today()})},false);
 $('word-count').textContent=wordCount(text)+' palavras'+(o.limit?' / '+o.limit:'');$('word-count').className=+o.limit&&wordCount(text)>o.limit?'danger':'sub';});
 });
 const snapshot=()=>{change(s=>{const x=s.letters.find(v=>v.id===o.id);(x.versions??=[]).push({date:today(),text:x.text||'',html:x.html||''})});toast('Versão salva')};
 const template=()=>{const outlines=o.type.includes('CV')?['Formação','Experiência profissional','Projetos e resultados verificáveis','Idiomas e certificações']:o.type.includes('E-mail')?['Assunto','Saudação','Contexto e objetivo','Pedido específico','Agradecimento e assinatura']:o.type.includes('Research')||o.type==='Study Plan'?['Problema e contexto','Objetivos','Método e etapas','Resultados esperados','Alinhamento com o programa']:['Motivação','Experiência relevante','Alinhamento com o programa','Objetivos profissionais'];
 change(s=>{const x=s.letters.find(v=>v.id===o.id);if(x.text)(x.versions??=[]).push({date:today(),text:x.text,html:x.html||''});x.text=[x.text,...outlines].filter(Boolean).join('\n\n');x.html=(x.html||esc(o.text||''))+outlines.map(t=>'<h3>'+t+'</h3><p><br></p>').join('')})};
 return stack(panel(o.name,'<div class="row">'+chip(o.type||'Documento')+chip(o.status||'Rascunho')+'<small>Salvamento automático local</small></div>',btn('Documentos',()=>go('Writing Studio'),'layers','small')+editBtn('letters',o)+btn('Excluir',()=>removeRecord('letters',o),'','small danger')),
 panel(readonly?'Registro de recomendação':'Editor',readonly?'<p>A autoria pertence ao recomendante. Acompanhe o responsável, o prazo e o status pelos dados do documento.</p>'+(o.text?'<details><summary>Texto preservado da versão anterior</summary><pre>'+esc(o.text)+'</pre></details>':''):'<div class="tools">'+toolbar+btn('Inserir estrutura',template,'layers','small')+btn('Modo foco',()=>document.body.classList.toggle('writing-focus'),'panel','small')+'</div><div class="editor" id="editor" contenteditable="true" role="textbox" aria-label="Texto do documento" aria-multiline="true">'+(o.html?cleanRich(o.html):esc(o.text||''))+'</div><div class="spread"><small id="word-count">'+wordCount(o.text)+' palavras'+(o.limit?' / '+esc(o.limit):'')+'</small><div class="tools">'+btn('Salvar versão',snapshot,'','small')+btn('Exportar texto',()=>download('documento.txt',S.letters.find(x=>x.id===o.id).text||''),'','small')+'</div></div>'),
 readonly?'':panel('Versões e comparação',versionCount?(o.versions||[]).map((v,i)=>'<div class="item"><div class="grow">Versão '+(i+1)+' · '+esc(v.date)+'</div>'+btn('Comparar',()=>{const now=S.letters.find(x=>x.id===o.id);modal('Comparar versões',grid('<section><h3>Versão '+(i+1)+'</h3><pre>'+esc(v.text)+'</pre></section><section><h3>Atual</h3><pre>'+esc(now.text||'')+'</pre></section>','duo'))},'','small')+'</div>').join(''):empty('Salve uma versão para comparar revisões.')),
 readonly?'':panel('Assistente de estrutura',prompts.map(p=>'<p>'+esc(p)+'</p>').join('')),readonly?'':panel('Checklist editorial',['Exemplos verificáveis','Programa e universidade corretos','Argumento revisado','Limite de palavras conferido'].map((name,i)=>taskLine({name,key:'writing-'+o.id+'-'+i},false)).join('')));
}
function formatText(cmd){const el=$('editor');el.focus();document.execCommand(cmd,false,null);el.dispatchEvent(new Event('input'))}
function interviews(){
 const start=()=>{const time=Date.now();modal('Sessão de prática','<p class="sub">Escolha a pergunta e responda em voz alta.</p>'+selectControl(questions,questions[0],v=>{UI.interviewQuestion=v},'Pergunta')+'<div class="stat-val" id="practice-clock" data-start="'+time+'">00:00</div>'+btn('Registrar resposta',()=>editRecord('practices',null,{name:UI.interviewQuestion||questions[0],date:today(),seconds:Math.max(1,Math.round((Date.now()-time)/1000))}),'check','primary'));UI.interviewQuestion=questions[0]};
 return stack(panel('Prática em inglês','<p>Use uma experiência real para contextualizar sua resposta, descrever suas ações e explicar o resultado.</p>',btn('Iniciar prática',start,'play','primary')),collection('practices','Sessões e evolução',[...S.practices].sort((a,b)=>b.date.localeCompare(a.date))));
}