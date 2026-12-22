'use strict';
// Each collection shares the same editor, validation and indexed search.
const nameField=['name','Título','text',true], dateField=['date','Data','date',true], noteField=['note','Observações','long'], urlField=['link','Fonte ou link','url'];
const stateField=['status','Situação',['Planejado','Em andamento','Concluído']];
const choices=(...values)=>values;
const strength=['Inicial','Moderada','Alta'];
const statusUni=['status','Etapa',stages];
const forms={
 tasks:['Tarefa',[['name','Atividade','text',true],dateField,['repeat','Repetição',['Única','Diária','Semanal','Mensal']],['category','Categoria',subjects],['priority','Prioridade',['Normal','Alta','Baixa']],['minutes','Duração em minutos','positive'],['deadline','Prazo final','date'],['time','Horário','time'],noteField]],
 sessions:['Sessão de inglês',[dateField,['skill','Área',studySkills],['minutes','Minutos estudados','positive',true],noteField]],
 scores:['Avaliação',[dateField,['kind','Tipo',['Simulado','Diagnóstico','TOEFL oficial']],['score','Nota geral (1–6)','band',true],...skills.map(s=>[s,s+' (1–6)','band']),['difficulty','Dificuldades','long'],['plan','Plano de revisão','long'],noteField]],
 vocab:['Palavra',[['word','Palavra em inglês','text',true],['meaning','Tradução','text',true],['pronunciation','Pronúncia'],['example','Frase de exemplo'],['context','Contexto'],['category','Categoria',wordCategories],['difficulty','Dificuldade',strength],dateField,['next','Próxima revisão','date']]],
 errors:['Erro',[['name','Erro cometido','text',true],['original','Frase original'],['correction','Correção','text',true],['note','Explicação','long'],['category','Categoria gramatical'],dateField,['reviews','Quantidade de revisões','integer'],['status','Aprendizado',['Em revisão','Aprendido']]]],
 course:['Item da Fluency',[nameField,['kind','Tipo',['Módulo','Unidade','Aula','Exercício','Revisão']],['parent','Pertence a','#course'],stateField,['date','Conclusão','date'],['difficulty','Dificuldade',strength],urlField,noteField]],
 materials:['Material',[nameField,['link','Endereço','url',true],['category','Categoria'],noteField]],
 phases:['Fase TOEFL',[nameField,['start','Início','date',true],['date','Fim','date',true],noteField]],
 academic:['Registro FIAP',[nameField,['kind','Tipo',['Disciplina','Projeto acadêmico','Certificado','Atividade extracurricular','Evento','Iniciação científica','TCC','Orientação','Networking','Entrega','Documento acadêmico']],['grade','Nota (0–10)','grade'],['mentor','Professor / orientador','#contacts'],['date','Prazo','date'],stateField,urlField,noteField]],
 contacts:['Professor',[['name','Nome','text',true],['email','E-mail','email'],['role','Disciplina ou cargo'],['specialty','Especialidade'],['projects','Projetos em conjunto','long'],['papers','Trabalhos relevantes','long'],['last','Último contato','date'],['next','Próximo contato','date'],['status','Recomendação',contactStages],noteField,...kitLabels.map((s,i)=>['kit'+i,s+' · referência'])]],
 interactions:['Interação',[['contact','Professor','#contacts',true],dateField,['name','Assunto','text',true],noteField]],
 letters:['Documento de escrita',[nameField,['type','Tipo',writingTypes],['person','Responsável'],['contact','Professor','#contacts'],['application','Candidatura','#applications'],['deadline','Prazo','date'],['limit','Limite de palavras','positive'],['status','Situação',['Rascunho','Solicitada','Em revisão','Concluída','Enviada']]]],
 practices:['Prática de entrevista',[['name','Pergunta',questions,true],dateField,['answer','Resposta em inglês','long',true],['seconds','Duração em segundos','positive'],['rating','Autoavaliação (1–5)','rating'],noteField]],
 portfolio:['Item do portfólio',[nameField,['type','Tipo',['Projeto','Certificado','Artigo','Apresentação','Experiência']],dateField,urlField,noteField]],
 universities:['Instituição',[['name','Universidade','text',true],statusUni,['course','Programa'],['area','Área',areas],['city','Cidade'],['deadline','Prazo','date'],['toefl','Requisito de inglês'],urlField,['verified','Requisitos verificados em','date'],['favorite','Favorita','check'],noteField,...criteria.map((s,i)=>['fit'+i,s,['Desconhecido','Atende','Parcial','Não atende']])]],
 scholarships:['Bolsa',[nameField,['year','Ano do edital','year'],['source','Órgão responsável'],urlField,['verified','Última verificação','date'],['status','Confirmação',['A verificar','Histórico','Confirmado no edital']],['date','Prazo oficial','date'],noteField]],
 applications:['Candidatura',[nameField,['university','Universidade','#universities'],['scholarship','Bolsa','#scholarships'],['date','Prazo','date'],['certainty','Prazo',['Estimado','Confirmado']],['status','Etapa',['Em pesquisa','Em preparação','Enviada','Entrevista','Aprovada','Reprovada']],['sent','Data de envio','date'],urlField,noteField]],
 docs:['Documento',[nameField,['date','Prazo','date'],['application','Candidatura','#applications'],noteField]],
 okrs:['Objetivo',[nameField,['date','Prazo','date'],noteField]],
 travel:['Item da viagem',[nameField,['date','Data estimada','date'],stateField,urlField,noteField]],
 money:['Movimentação',[dateField,['type','Tipo',['Aporte','Despesa']],['amount','Valor em BRL','positive',true],['category','Categoria',costs],noteField]],
 budgets:['Orçamento',[['category','Categoria',costs,true],['amount','Valor planejado em BRL','positive',true],noteField]],
 rates:['Câmbio',[dateField,['currency','Moeda',['CNY','USD']],['rate','BRL por unidade','positive',true],urlField]],
 risks:['Risco',[nameField,['prob','Probabilidade',['A avaliar','Baixa','Média','Alta']],['impact','Impacto',['A avaliar','Baixo','Médio','Alto']],['prevent','Prevenção','long'],['note','Contingência','long'],['date','Prazo','date'],['status','Situação',['Aberto','Monitorando','Mitigado','Encerrado']]]],
 reviews:['Reflexão',[dateField,['period','Período',['Semanal','Mensal','Trimestral']],['note','Reflexão','long',true],['next','Prioridades para o próximo período','long']]],
 library:['Anotação',[nameField,['folder','Pasta'],['tags','Tags separadas por vírgulas'],['favorite','Favorita','check'],['note','Texto','long'],['related','Outra anotação','#library'],['university','Universidade vinculada','#universities'],urlField]],
 cities:['Cidade',[nameField,['unis','Universidades'],['cost','Custo estimado e moeda'],['climate','Clima'],['transport','Transporte'],['economy','Economia'],['opportunities','Oportunidades acadêmicas'],urlField,['verified','Data da consulta','date'],noteField]],
 guides:['Ficha de pesquisa',[nameField,['section','Central',['China Explorer','Enciclopédia CSC']],['note','Conteúdo','long'],['source','Fonte oficial'],urlField,['year','Ano do edital','year'],['verified','Última verificação','date'],['status','Confirmação',['Roteiro de pesquisa','Histórico','Confirmado no edital']]]],
 milestones:['Marco',[nameField,['start','Início','date',true],['date','Data prevista','date',true],['category','Categoria',subjects],['certainty','Prazo',['Estimado','Confirmado']],['depends','Depende do marco','#milestones'],noteField]],
 posts:['Publicação',[nameField,['brand','Marca',['Studio Horror','Nottewear'],true],['channel','Plataforma','text',true],['date','Primeira publicação','date',true],['time','Horário','time',true],['repeat','Repetição',['Única','Semanal','Quinzenal'],true],noteField]],
 postGoals:['Frequência de publicação',[['channel','Plataforma','text',true],nameField,['frequency','Frequência','text',true]]],
 weeklyItems:['Tarefa semanal',[nameField,['category','Categoria',subjects],['minutes','Duração em minutos','positive',true],['priority','Prioridade',['Normal','Alta','Baixa']],['weekday','Concluir até',weekdays]]]
};
const recordTitle=o=>String(o.name||o.word||o.skill||o.category||o.currency||o.note||o.date||'Registro');
