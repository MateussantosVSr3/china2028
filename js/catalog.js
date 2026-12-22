'use strict';
const groups = {
 'Mission Control':['Dashboard','Mission Briefing','Meu Dia','Semana','Tarefas','Calendário','Cronograma'],
 'English Academy':['Inglês','Fluency','TOEFL','Vocabulário','Flashcards','Diário de erros','Simulados','Materiais'],
 'Academic Strategy':['FIAP','Professores','Recomendações','Writing Studio','Entrevistas','Portfólio'],
 'China 2028':['China Explorer','Universidades','Enciclopédia CSC','Bolsas','Candidaturas','Documentação','Viagem'],
 'Project Management':['Financeiro','OKRs','Riscos','Relatórios','Conquistas','Anotações'],
 'System':['Configurações','Backup','Exportação','Aparência'],
 'Projetos pessoais':['Outras tarefas']
};
const cityNames=['Beijing','Shanghai','Shenzhen','Guangzhou','Hangzhou','Nanjing','Xiamen','Wuhan','Chengdu','Tianjin',"Xi'an",'Suzhou'];
const universityNames=[...unis,'Shanghai University','Beijing Normal University','Zhejiang Gongshang University','Southwestern University of Finance and Economics','Shanghai University of Finance and Economics','Central University of Finance and Economics','Dongbei University of Finance and Economics'];
const riskNames=['Nota TOEFL insuficiente','Perda de prazos','Falta de recomendações','Atraso na emissão do diploma','Incompatibilidade da graduação com o programa','Documentos inválidos','Reserva financeira insuficiente','Sobrecarga de estudos','Não aprovação na bolsa CSC','Mudanças nos requisitos','Dificuldades de adaptação'];
const subjects=['Inglês','FIAP','CSC','Universidades','Documentos','Carreira','Finanças','Pessoal'];
const skills=['Reading','Listening','Speaking','Writing'];
const studySkills=['Fluency',...skills,'Vocabulary','Grammar','TOEFL','Revisão'];
const stages=['A pesquisar','Em análise','Elegível','Não elegível','Em preparação','Enviada','Aprovada','Reprovada'];
const contactStages=['Identificado','Contatado','Apoio confirmado','Carta solicitada','Carta recebida'];
const costs=['TOEFL','Passaporte','Traduções','Autenticações','Taxas de candidatura','Exames médicos','Visto','Passagens','Alojamento','Alimentação','Transporte','Reserva de emergência','Outros'];
const criteria=['Formação em Engenharia de Software','Alinhamento do curso','Financiamento','Idioma','Proficiência exigida','Experiência profissional','Custos descobertos','Cidade','Preferências pessoais','Documentação'];
const areas=['Master in Management','Business Administration','International Business','Project Management','Business Analytics','Technology Management','Innovation Management','Digital Transformation','MBA'];
const questions=['Tell me about yourself.','Why do you want to study in China?','Why did you choose this university?','Why are you applying for the CSC scholarship?','Why do you want to study Business and Management?','How does your background in Software Engineering relate to business?','What are your career goals?','What are your strengths and weaknesses?','Tell us about a challenging project.','What contribution can you make to our university?'];
const writingTypes=['Motivation Letter','Statement of Purpose','Personal Statement','Study Plan','Research Proposal','Academic CV','Professional CV','E-mail para professor','E-mail para universidade','Recomendação'];
const prompts=['Por que estudar na China?','Por que esta universidade e este programa?','Como Engenharia de Software se relaciona com Administração?','Que experiência em operações, projetos, indicadores ou automação você pode demonstrar?','Qual problema empresarial pretende resolver?','Quais são seus objetivos e como aplicará o aprendizado?'];
const wordCategories=['Business','Management','Technology','Academic English','Finance','Leadership','Project Management','Daily Conversation','Travel','University Life'];
const official={ets:'https://www.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026',china:'https://english.www.gov.cn/2025special/bizexpatsinchina2025/',a:'https://admission.blcu.edu.cn/en/2026/1028/c1146a3080/page.htm',b:'https://admission-is.bnu.edu.cn/english/international/chineseovernment/typebchinese/index.html',campus:'https://www.campuschina.org/',csc:'https://www.csc.edu.cn/'};
const topics={
 'Cultura chinesa':'Escolha um feriado e pesquise seu significado e o calendário do campus.',
 'Costumes sociais':'Pergunte ao escritório internacional como se apresentar e participar de encontros.',
 'Etiqueta acadêmica':'Consulte o manual do departamento sobre citações, presença e comunicação com docentes.',
 'Sistema universitário':'Compare a matriz curricular, o idioma e os critérios de conclusão dos mestrados.',
 'Vida estudantil':'Localize as associações e atividades de integração da universidade.',
 'Transporte público':'O guia nacional descreve a compra de passagens pelo 12306. Consulte horários e tarifas locais.',
 'Alimentação':'Pesquise restaurantes universitários e como comunicar restrições alimentares.',
 'Clima':'Compare temperaturas e chuvas do mês de chegada no serviço meteorológico local.',
 'Segurança':'Salve os contatos do campus, do consulado e dos serviços de emergência.',
 'Saúde':'Confira cobertura, hospitais indicados e orientações da seguradora escolhida.',
 'Moradia':'Peça ao campus informações atuais sobre vagas, contrato e caução.',
 'Custo de vida':'Monte um orçamento com cotações datadas de aluguel, refeições e transporte.',
 'Aplicativos':'Verifique os aplicativos de transporte e serviços utilizados no campus.',
 'Pagamentos digitais':'O guia nacional descreve opções de pagamento móvel, cartões e dinheiro. Verifique o suporte ao seu cartão.',
 'Internet e regulamentações':'Consulte as orientações oficiais atualizadas e a política da rede universitária.',
 'Documentação de residência':'Confira com o escritório internacional e a autoridade de imigração os procedimentos para o seu caso.',
 'Adaptação cultural':'Planeje sua primeira semana e identifique uma pessoa de referência no campus.',
 'Mandarim básico':'你好 (nǐ hǎo) significa olá. 谢谢 (xièxie) significa obrigado. Pratique apresentar seu nome e pedir direções.'
};
const cscTopics=[
 ['A bolsa CSC','Pesquise a chamada do Chinese Government Scholarship aplicável ao seu nível de formação.'],
 ['Type A','O guia bilateral da BLCU para 2027 orienta procurar a autoridade de encaminhamento do país de origem.'],
 ['Type B','A BNU orienta selecionar Type B para o Chinese University Program da instituição e seguir também o processo da universidade.'],
 ['Outras modalidades','Consulte o catálogo do CSC e registre a chamada específica.'],
 ['Elegibilidade','Verifique nível de curso, formação aceita e critérios do programa.'],
 ['Benefícios','O guia bilateral da BLCU descreve categorias de apoio. Registre a cobertura aplicável à sua chamada.'],
 ['Candidatura','Identifique a modalidade, a autoridade receptora e os sistemas de envio.'],
 ['Documentação','A BLCU lista identificação, formação e histórico. Confira formato e validade em sua chamada.'],
 ['Idioma','A BNU remete candidatos a cursos em outros idiomas às exigências da universidade.'],
 ['Study Plan','Prepare o plano e confira sua extensão e idioma nas instruções institucionais.'],
 ['Recomendações','O guia BLCU descreve cartas acadêmicas para pós-graduação. Verifique as regras do ciclo desejado.'],
 ['Pré-admissão','A BLCU inclui pré-admissão no fluxo bilateral de 2027. Verifique a exigência específica.'],
 ['Exames médicos','Confira formulário, validade e momento do exame no edital.'],
 ['Entrevistas','Pergunte ao programa se haverá entrevista e qual o canal de convocação.'],
 ['Resultados','Acompanhe o canal da autoridade receptora e registre a decisão.'],
 ['Visto','Após a admissão, consulte a representação consular sobre o procedimento vigente.'],
 ['Matrícula','O guia BLCU orienta apresentar os documentos originais na matrícula.'],
 ['Obrigações','Leia os termos da concessão e as regras de registro e acompanhamento.']
];
const phaseData=[['Diagnóstico e organização','2026-12-01','2026-12-31'],['Base linguística','2027-01-01','2027-03-31'],['Inglês acadêmico','2027-04-01','2027-06-30'],['Intensivo e simulados','2027-07-01','2027-08-31'],['Primeira tentativa, conforme prontidão','2027-09-01','2027-09-30'],['Reavaliação e entrevistas','2027-10-01','2027-12-31']];
const materialData=[['ETS TOEFL',official.ets],['BBC Learning English','https://www.bbc.co.uk/learningenglish'],['Cambridge Dictionary','https://dictionary.cambridge.org/'],['VOA Learning English','https://learningenglish.voanews.com/'],['TED Talks','https://www.ted.com/talks'],['YouGlish','https://youglish.com/'],['Fluency Academy','https://fluency.io/']];
const cscChecks=['Verificar Type A e órgão responsável','Verificar Type B e regras da universidade','Confirmar cobertura e requisitos','Verificar limites de candidaturas','Pesquisar bolsas institucionais alternativas'];
const okrNames=['Atingir nota TOEFL exigida','Obter três recomendações','Identificar 10 programas elegíveis','Obter bolsa com financiamento suficiente','Regularizar visto e embarcar'];
const weekdays=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
const weeklySkills=['Reading','Listening','Speaking','Writing','Grammar','Simulado TOEFL','Revisão semanal'];
const kitLabels=['Currículo','Histórico acadêmico','Projetos realizados','Objetivos profissionais','Programas pretendidos','Prazos','Orientações oficiais'];
const messageTemplates={
 'Apresentar objetivo':'Professor(a) [nome], estou planejando uma candidatura a um mestrado em Business & Management na China. Gostaria de conversar sobre como conectar minha formação ao programa.',
 'Solicitar orientação':'Professor(a) [nome], poderia me orientar sobre [tema]? Posso enviar um breve resumo e combinar um horário conveniente.',
 'Solicitar recomendação':'Professor(a) [nome], considerando nosso trabalho em [projeto], teria disponibilidade para escrever uma recomendação para [programa] até [data]?',
 'Enviar apoio':'Encaminho meu currículo, histórico, resumo do projeto e as orientações oficiais de [programa]. Fico à disposição para esclarecer qualquer ponto.',
 'Acompanhar':'Professor(a) [nome], gostaria de acompanhar o pedido referente a [programa], cujo prazo é [data]. Posso ajudar com algum material?',
 'Agradecer':'Professor(a) [nome], agradeço pelo tempo e pela recomendação. Compartilharei as novidades da candidatura.'
};
