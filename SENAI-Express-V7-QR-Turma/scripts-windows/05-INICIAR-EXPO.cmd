@echo off
cd /d "%~dp0..\mobile"
echo Confira antes o IPv4 em mobile\src\config.ts
npx expo start --clear
pause
