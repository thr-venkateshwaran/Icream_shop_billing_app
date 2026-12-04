@echo off
title IceBill - Chill Buddy Billing App
cd /d "%~dp0"
echo Starting IceBill on http://localhost:8080 ...
start "" "http://localhost:8080"
"C:\Users\thrve\AppData\Local\Python\bin\python.exe" -m http.server 8080
pause
