[CmdletBinding()]
param([string]$VmAddress='163.176.204.45', [string]$VmUser='ubuntu', [string]$AccessDirectory='D:\Sprint 3\JAVA\vm')
$ErrorActionPreference='Stop'
if ($VmAddress -notmatch '^[A-Za-z0-9.-]+$' -or $VmUser -notmatch '^[a-z_][a-z0-9_-]*$') { throw 'Host ou usuário inválido.' }
$root=Split-Path -Parent $PSScriptRoot
$keyPath=Join-Path $AccessDirectory 'deploy.key'
$knownCopy=Join-Path $env:TEMP ('china2028-host-'+[guid]::NewGuid().ToString('N'))
Copy-Item -LiteralPath (Join-Path $AccessDirectory 'known_hosts') -Destination $knownCopy
try {
$knownPath=$knownCopy
$options=@('-o','BatchMode=yes','-o','ConnectTimeout=8','-o','StrictHostKeyChecking=yes','-o',('UserKnownHostsFile='+$knownPath.Replace('\','/').Replace(' ','\ ')),'-o','IdentitiesOnly=yes','-i',$keyPath)
$destination="$VmUser@$VmAddress"
& ssh @options $destination 'hostname && sudo -n true && command -v node && command -v curl && command -v openssl'
if($LASTEXITCODE){throw 'A verificação de SSH e pré-requisitos falhou antes da publicação.'}
$release=[guid]::NewGuid().ToString('N')
$archive=Join-Path $env:TEMP "china2028-$release.tar.gz"
$remoteArchive="/tmp/china2028-$release.tar.gz"
$remoteDir="/opt/china2028/releases/$release"
try {
    & tar -czf $archive -C $root index.html app.css js assets manifest.webmanifest sw.js deploy/server.cjs deploy/install-vm.sh
    if($LASTEXITCODE){throw 'Falha ao empacotar a aplicação.'}
    $digest=(Get-FileHash -Algorithm SHA256 -LiteralPath $archive).Hash.ToLowerInvariant()
    & scp @options $archive ("${destination}:$remoteArchive")
    if($LASTEXITCODE){throw 'Falha na transferência.'}
    $install="set -eu && echo '$digest  $remoteArchive' | sha256sum -c - && sudo -n install -d -m 755 '$remoteDir' && sudo -n tar --no-same-owner -xzf '$remoteArchive' -C '$remoteDir' && cd '$remoteDir' && sudo -n sh deploy/install-vm.sh && rm -f '$remoteArchive'"
    & ssh @options $destination $install
    if($LASTEXITCODE){throw 'A VM não confirmou a publicação. Consulte o status de china2028.service.'}
    Write-Output 'Abra uma segunda sessão SSH com -L 8788:127.0.0.1:8788 e acesse http://127.0.0.1:8788. Usuário: mission.'
} finally {
    if(Test-Path -LiteralPath $archive){Remove-Item -LiteralPath $archive}
}
} finally { Remove-Item -LiteralPath $knownCopy -ErrorAction SilentlyContinue }