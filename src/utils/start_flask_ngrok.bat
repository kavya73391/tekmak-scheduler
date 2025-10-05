@echo off
REM 1. Start Flask app
start "" cmd /k "python app.py"

REM 2. Wait a few seconds for Flask to start
timeout /t 5

REM 3. Start ngrok tunnel
start "" cmd /k "D:\ngrok-v3-stable-windows-amd64\ngrok.exe http 5000"
