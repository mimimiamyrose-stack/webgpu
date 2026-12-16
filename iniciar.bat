@echo off
setlocal
cd /d "%~dp0"
title MEGASTRUCTURE - CITYORG

where node >nul 2>nul
if errorlevel 1 (
  echo ERRO: Node.js nao foi encontrado.
  echo Instale o Node.js LTS e execute este arquivo novamente.
  echo https://nodejs.org/
  pause
  exit /b 1
)

if not exist "%~dp0servidor.js" (
  echo ERRO: servidor.js nao foi encontrado nesta pasta.
  pause
  exit /b 1
)
if not exist "%~dp0index.html" (
  echo ERRO: index.html nao foi encontrado nesta pasta.
  pause
  exit /b 1
)

echo Iniciando MEGASTRUCTURE - CITYORG...
echo.

rem Inicia o servidor em uma janela separada, mantendo-o aberto.
start "MEGASTRUCTURE - Servidor CITYORG" cmd /k "cd /d "%~dp0" ^&^& node servidor.js"

rem Aguarda o servidor responder antes de abrir o jogo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$u='http://127.0.0.1:8080'; $ok=$false; for($i=0;$i -lt 30;$i++){ try { $r=Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){$ok=$true;break} } catch {}; Start-Sleep -Seconds 1 }; if($ok){Start-Process $u; exit 0}else{exit 1}"
if errorlevel 1 (
  echo.
  echo Nao foi possivel iniciar o jogo na porta 8080.
  echo Verifique se a porta ja esta em uso ou se o servidor apresentou erro.
  pause
  exit /b 1
)

echo Jogo aberto no navegador. Deixe a janela do servidor aberta enquanto joga.
exit /b 0
