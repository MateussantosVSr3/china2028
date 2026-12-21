[CmdletBinding()]
param([int]$Port=8788,[string]$AccessDirectory='D:\Sprint 3\JAVA\vm')
$ErrorActionPreference='Stop'
$vmTarget='ubuntu@163.176.204.45'
$key=(Join-Path $AccessDirectory 'deploy.key')
$known=(Join-Path $AccessDirectory 'known_hosts').Replace('\','/').Replace(' ','\ ')
$sshOptions=@('-o','BatchMode=yes','-o','ConnectTimeout=8','-o','IdentitiesOnly=yes','-o','StrictHostKeyChecking=yes','-o',('UserKnownHostsFile='+$known),'-i',$key)
$secret=& ssh @sshOptions $vmTarget "sudo -n sed -n 's/^MISSION_PASSWORD=//p' /etc/china2028/origin.env"
if($LASTEXITCODE -ne 0 -or $secret -notmatch '^[a-f0-9]{48}$'){throw 'Não foi possível ler a credencial da aplicação na VM.'}
$url="http://127.0.0.1:$Port/"
$auth='Basic '+[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('mission:'+$secret))
function Test-Origin {
    try {
        $response=Invoke-WebRequest -UseBasicParsing -Uri $url -Headers @{Authorization=$auth} -TimeoutSec 2
        return $response.StatusCode -eq 200 -and $response.Content -match 'CHINA 2028'
    } catch { return $false }
}
$forward=$null
try {
    if(!(Test-Origin)){
        $argsForSsh=@('-N','-T','-o','ExitOnForwardFailure=yes','-o','ServerAliveInterval=30','-L',("127.0.0.1:${Port}:127.0.0.1:8788"))
        $quoted=$sshOptions | ForEach-Object { if($_ -match ' '){'"'+$_+'"'}else{$_} }
        $forward=Start-Process -FilePath (Get-Command ssh.exe).Source -ArgumentList ($argsForSsh+$quoted+$vmTarget) -WindowStyle Hidden -PassThru
        $ready=$false
        foreach($attempt in 1..15){
            Start-Sleep -Milliseconds 300
            if($forward.HasExited){throw 'O encaminhamento SSH encerrou. Confira se a porta local está livre.'}
            if(Test-Origin){$ready=$true;break}
        }
        if(!$ready){throw 'A página autenticada não respondeu pelo encaminhamento SSH.'}
    }
    $status=& curl.exe -sS --max-time 4 -o NUL -w '%{http_code}' ($url+'js/model.js')
    if($status -ne '401'){throw 'Falha na verificação do acesso anônimo.'}
    Set-Clipboard -Value $secret
    Write-Output "URL=$url"
    Write-Output 'Usuário mission. A senha foi copiada para a área de transferência.'
    if($forward){Write-Output "Processo SSH: $($forward.Id)"}
} catch {
    if($forward -and !$forward.HasExited){$forward.Kill()}
    throw
}