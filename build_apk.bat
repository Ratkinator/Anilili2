@echo off
set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
set "PATH=%JAVA_HOME%\bin;%PATH%"
cd /d "C:\Users\vvlad\.gemini\antigravity\scratch\Anilili-main\android"
call gradlew.bat assembleDebug
if %ERRORLEVEL% equ 0 (
    echo BUILD SUCCESS
    copy /y "app\build\outputs\apk\debug\app-debug.apk" "..\Anilili.apk"
) else (
    echo BUILD FAILED
)
