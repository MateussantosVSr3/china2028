[CmdletBinding()]
param([switch]$Tunnel, [switch]$PromptPassword, [switch]$CopyPassword, [int]$Port = 8788)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$privateDir = Join-Path $projectRoot '.runtime'
$secretPath = Join-Path $privateDir 'mission.dpapi'
if ($Tunnel) { $cloudflared = (Get-Command cloudflared.exe -ErrorAction Stop).Source }
if ($PromptPassword) {
    $secure = Read-Host 'Senha da sessão (mínimo de 16 caracteres)' -AsSecureString
} elseif (!(Test-Path -LiteralPath $secretPath)) {
    if ($CopyPassword) { throw 'Inicie o servidor uma vez para gerar sua senha.' }
    [IO.Directory]::CreateDirectory($privateDir) | Out-Null
    $bytes = New-Object byte[] 30
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $secure = ConvertTo-SecureString ([Convert]::ToBase64String($bytes)) -AsPlainText -Force
    [IO.File]::WriteAllText($secretPath, ($secure | ConvertFrom-SecureString))
} else {
    $secure = ConvertTo-SecureString ([IO.File]::ReadAllText($secretPath))
}
$credential = [PSCredential]::new('mission', $secure)
if ($CopyPassword) {
    Set-Clipboard -Value $credential.GetNetworkCredential().Password
    Write-Output 'Senha copiada. Usuário: mission'
    return
}
$node = (Get-Command node.exe -ErrorAction Stop).Source
$nodeServer = $null
try {
    $env:MISSION_PASSWORD = $credential.GetNetworkCredential().Password
    $env:MISSION_PORT = [string]$Port
    $nodeServer = Start-Process -FilePath $node -ArgumentList @('deploy/server.cjs') -WorkingDirectory $projectRoot -PassThru -WindowStyle Hidden
    Remove-Item Env:MISSION_PASSWORD
    Remove-Item Env:MISSION_PORT
    $url = "http://127.0.0.1:$Port"
    $header = 'Basic ' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('mission:' + $credential.GetNetworkCredential().Password))
    $ready = $false
    foreach ($attempt in 1..20) {
        Start-Sleep -Milliseconds 250
        if ($nodeServer.HasExited) { throw 'O servidor encerrou. Verifique se a porta está livre.' }
        try {
            $res = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 -Uri $url -Headers @{Authorization=$header}
            if ($res.StatusCode -eq 200) { $ready=$true; break }
        } catch {}
    }
    if (!$ready) { throw 'A origem autenticada não respondeu.' }
    try {
        Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 -Uri $url | Out-Null
        throw 'A origem respondeu sem autenticação. Publicação cancelada.'
    } catch {
        if ($null -eq $_.Exception.Response -or [int]$_.Exception.Response.StatusCode -ne 401) { throw }
    }
    Write-Output "Origem protegida em $url · usuário mission. Para copiar a senha execute .\deploy\start.ps1 -CopyPassword"
    if ($Tunnel) { & $cloudflared tunnel --url $url } else { $nodeServer.WaitForExit() }
} finally {
    Remove-Item Env:MISSION_PASSWORD,Env:MISSION_PORT -ErrorAction SilentlyContinue
    if ($nodeServer -and !$nodeServer.HasExited) { $nodeServer.Kill() }
}