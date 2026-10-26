@echo off
title Opening Anilili in Android Studio...
cd /d "%~dp0"
echo Syncing latest web assets to Android...
call npx cap sync android
echo Launching Android Studio...
if exist "C:\Program Files\Android\Android Studio\bin\studio64.exe" (
    start "" "C:\Program Files\Android\Android Studio\bin\studio64.exe" "%~dp0android"
) else (
    call npx cap open android
)
echo Android Studio is opening C:\Users\vvlad\.gemini\antigravity\scratch\Anilili-main\android
