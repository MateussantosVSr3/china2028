'use strict';
const cloudKey = 'china2028-cloud';
let cloudBusy = false, cloudTimer, cloudMessage = '';
const cloudBinding = () => JSON.parse(localStorage.getItem(cloudKey) || 'null');
const hexBytes = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
const snapshotHash = async raw => hexBytes(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))));

function cloudStatus(message) {
 cloudMessage = message;
 if ($('cloud-status')) $('cloud-status').textContent = message;
}
async function cloudRequest(key, payload) {
 const options = {cache:'no-store', headers:{Authorization:'Bearer '+key}};
 if (payload) {
  options.method='PUT';
  options.headers['Content-Type']='application/json';
  options.body=JSON.stringify(payload);
 }
 const response=await fetch('/api/plan',options);
 if (response.ok) return response.json();
 if (response.status===409) throw Error('Há uma versão mais recente no banco. Exporte as alterações locais antes de carregar a versão do banco.');
 if (response.status===404) throw Error('Planejamento não encontrado. Confira a chave e o endereço do aplicativo.');
 if (response.status===413) throw Error('O planejamento ultrapassou o limite de 2 MB. Exporte um backup JSON.');
 throw Error((await response.json().catch(()=>({}))).error || 'Não foi possível acessar o banco. Tente novamente.');
}
function queueCloudSync() {
 if (!localStorage.getItem(cloudKey)) {
  if (!['https:', 'http:'].includes(location.protocol)) return;
  localStorage.setItem(cloudKey,JSON.stringify({key:hexBytes(crypto.getRandomValues(new Uint8Array(32))),version:0,hash:''}));
 }
 cloudStatus('Verificação da cópia no banco pendente.');
 clearTimeout(cloudTimer);
 cloudTimer=setTimeout(()=>syncCloud(),800);
}
async function syncCloud(forceRead=false, joinKey='') {
 if (cloudBusy) return;
 const binding=cloudBinding();
 if (!binding && !joinKey) return;
 const key=joinKey || binding.key;
 const before=rawSaved;
 if (!before || before!==localStorage.getItem(KEY)) return;
 cloudBusy=true;
 let again=false;
 try {
  cloudStatus('Sincronizando…');
  const hash=await snapshotHash(before);
  const current=()=>JSON.stringify(binding)===JSON.stringify(cloudBinding());
  if (!current()) return;
  if (joinKey || forceRead || (binding.version && binding.hash===hash)) {
   const remote=await cloudRequest(key);
   if (!current() || before!==rawSaved || before!==localStorage.getItem(KEY)) throw Error('O plano mudou durante a consulta. Sincronize novamente.');
   if (joinKey || forceRead || remote.version!==binding.version) {
    if ($('dialog').open || document.activeElement?.isContentEditable) throw Error('Conclua a edição e sincronize novamente.');
    const next=migrate(validBackup(remote.data));
    const nextHash=await snapshotHash(JSON.stringify(next));
    if (!current() || rawSaved!==before) throw Error('O plano mudou. Sincronize novamente.');
    persist(next,false);
    localStorage.setItem(cloudKey,JSON.stringify({key,version:remote.version,hash:nextHash}));
    render();
   }
  } else {
   const remote=await cloudRequest(key,{version:binding.version,data:JSON.parse(before)});
   if (!current()) return;
   localStorage.setItem(cloudKey,JSON.stringify({key,version:remote.version,hash}));
   again=before!==rawSaved && rawSaved===localStorage.getItem(KEY);
  }
  cloudStatus('Sincronizado com o banco.');
 } catch(error) {
  cloudStatus('Cópia no banco sem confirmação. '+error.message);
  if (joinKey || forceRead) toast(error.message);
 } finally {
  cloudBusy=false;
  if (again) queueCloudSync();
 }
}
function cloudPanel() {
 const binding=cloudBinding();
 const create=()=>{
  if (!cloudBinding()) localStorage.setItem(cloudKey,JSON.stringify({key:hexBytes(crypto.getRandomValues(new Uint8Array(32))),version:0,hash:''}));
  render();
  syncCloud();
 };
 const join=()=>{
  const key=prompt('Cole a chave privada do outro dispositivo. Ao conectar, o plano do banco substituirá o deste navegador. Exporte antes o que deseja guardar.')?.trim();
  if (!key) return;
  if (!/^[a-f0-9]{64}$/.test(key)) return toast('Chave inválida.');
  syncCloud(true,key);
 };
 const showKey=()=>modal('Chave privada','<p>Quem tiver esta chave poderá ler e alterar seu planejamento. Copie para o seu outro dispositivo.</p><textarea readonly aria-label="Chave privada">'+esc(binding.key)+'</textarea>');
 return panel('Banco de dados','<p id="cloud-status" role="status">'+esc(cloudMessage || (binding?'Sincronização ativada neste dispositivo.':'Conecte seu planejamento para acessá-lo em outro dispositivo.'))+'</p><div class="tools">'+
  (binding?btn('Sincronizar agora',()=>syncCloud())+btn('Ver chave privada',showKey)+btn('Carregar versão do banco',()=>{if(confirm('Substituir o planejamento local pela versão do banco?'))syncCloud(true)}):btn('Salvar no banco',create,'check','primary'))+btn('Usar chave de outro dispositivo',join)+'</div>');
}
window.addEventListener('online',queueCloudSync);
