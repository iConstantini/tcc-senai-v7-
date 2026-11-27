@echo off
setlocal
cd /d "%~dp0..\backend"
echo ========================================================
echo    SENAI EXPRESS V7 - QR PUBLICO PARA A TURMA
echo ========================================================
echo.
echo [1/4] Conferindo backend local...
curl -fsS http://127.0.0.1:3334/api/health >nul 2>&1
if errorlevel 1 (
 echo ERRO: backend desligado ou banco desconectado.
 echo Primeiro: scripts-windows\03-INICIAR-BACKEND.cmd
 pause
 exit /b 1
)
echo [2/4] Conferindo Cloudflare Tunnel...
where cloudflared >nul 2>&1
if errorlevel 1 (
 echo Cloudflared nao encontrado. Instale com:
 echo winget install --id Cloudflare.cloudflared -e
 echo Depois feche e reabra o CMD e execute este arquivo novamente.
 pause
 exit /b 1
)
echo [3/4] Abrindo portal exclusivo de alunos na porta 3335...
start "V7 - Portal dos alunos" cmd /k "node src/student-gateway.js"
timeout /t 3 >nul
curl -fsS http://127.0.0.1:3335/api/health >nul 2>&1
if errorlevel 1 (
 echo ERRO: Gateway nao iniciou. Veja a janela Portal dos alunos.
 pause
 exit /b 1
)
start "" "http://127.0.0.1:3334/apresentacao/"
echo.
echo [4/4] Iniciando tunel temporario HTTPS...
echo.
echo COPIE O LINK https://...trycloudflare.com que aparecer abaixo.
echo COLE esse link na tela de apresentacao que acabou de abrir.
echo O QR vai levar alunos para https://...trycloudflare.com/app/?cadastro=1
echo NAO feche este terminal durante a aula.
echo.
cloudflared tunnel --url http://127.0.0.1:3335
pause
