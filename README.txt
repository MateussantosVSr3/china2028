CHINA 2028 — Mission Control 2.0

Abra index.html no navegador. A aplicação usa HTML, CSS e JavaScript, sem dependências para uso local.
Para conservar os dados da versão anterior, abra a mesma URL ou o mesmo arquivo no perfil de navegador original.
A migração copia a base v1 para v2 e mantém a chave antiga. Se mudar de URL, use Backup para exportar no endereço anterior e restaurar no novo.
Os dados e backups JSON são mantidos em texto legível. Guarde arquivos oficiais e cartas confidenciais em armazenamento privado.

Use Ctrl+K para buscar páginas e registros. Em Semana, ajuste minutos, disponibilidade e prioridades. Em Configurações, personalize as datas estimadas e metas.
O TOEFL segue as informações da ETS consultadas em 07/12/2026. Os exemplos de CSC distinguem referências históricas dos editais que você confirmar. As imagens das cidades são representações geradas por IA.
A instalação PWA e o modo offline funcionam em uma hospedagem estática HTTPS ou em localhost compatível com service workers. O servidor protegido exige autenticação online.

Testes com Node.js 24+
  node --test tests/model.test.cjs tests/browser.test.cjs
O teste de navegador usa Edge ou Chrome instalado. CHROME_PATH permite selecionar o executável.

Publicação protegida
O servidor Node escuta apenas em 127.0.0.1:8788. A autenticação HTTP protege a página e todos os recursos. O usuário é mission.
No Windows, deploy/start.ps1 inicia a origem. Com cloudflared.exe no PATH, use deploy/start.ps1 -Tunnel. O script usa uma senha aleatória protegida pelo Windows. Use -CopyPassword para copiá-la ou -PromptPassword para informar uma senha a cada sessão.
A URL do Quick Tunnel é temporária. Exporte o backup antes de trocar o endereço.
Na VM, deploy/publish-vm.ps1 verifica SSH e pré-requisitos, copia a versão e valida a origem autenticada antes de desativar o serviço SmartDealer. O serviço novo pode ser acessado por encaminhamento SSH ou Cloudflare Tunnel. O instalador mantém os arquivos e dados do serviço anterior para recuperação.
Publicação na Vercel
Importe a raiz deste projeto usando o preset Other. O vercel.json configura o build e encaminha as páginas e recursos à função autenticada.
Em Environment Variables, defina MISSION_PASSWORD com pelo menos 16 caracteres para Production e, se usar previews, também para Preview. Faça o deploy e entre com o usuário mission.
Para levar seu planejamento, exporte o JSON na tela Backup do endereço local e restaure-o na mesma tela do domínio de produção.
