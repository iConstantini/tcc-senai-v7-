@echo off
cd /d "%~dp0..\backend"
echo Configure backend\.env antes!
npm run create-admin
pause
