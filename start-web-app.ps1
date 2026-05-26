$ErrorActionPreference = "SilentlyContinue"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 3000
$Url = "http://127.0.0.1:$Port/login"
$NodeDir = Join-Path $env:APPDATA "fnm\node-versions\v24.15.0\installation"
$Npm = Join-Path $NodeDir "npm.cmd"

function Test-CactusServer {
  try {
    $response = Invoke-WebRequest -UseBasicParsing -Uri $Url -TimeoutSec 2
    return $response.StatusCode -eq 200
  } catch {
    return $false
  }
}

if (-not (Test-CactusServer)) {
  if (Test-Path $Npm) {
    $command = "`$env:PATH = '$NodeDir;' + `$env:PATH; & '$Npm' run dev -- --hostname 127.0.0.1 --port $Port"
    Start-Process `
      -FilePath "powershell" `
      -ArgumentList "-NoProfile -ExecutionPolicy Bypass -Command $command" `
      -WorkingDirectory $Root `
      -WindowStyle Hidden

    for ($i = 0; $i -lt 90; $i++) {
      if (Test-CactusServer) {
        break
      }

      Start-Sleep -Seconds 1
    }
  } else {
    Start-Process (Join-Path $Root "README.md")
    exit
  }
}

Start-Process $Url
