@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul || (echo [ERROR] Node.js not found. Install Node.js LTS: https://nodejs.org/ & exit /b 1)
where java >nul 2>nul || (echo [ERROR] Java/JDK not found. Install JDK 17 and set JAVA_HOME. & exit /b 1)
if "%ANDROID_HOME%"=="" if "%ANDROID_SDK_ROOT%"=="" (echo [ERROR] ANDROID_HOME/ANDROID_SDK_ROOT not set. Install Android Studio + SDK. & exit /b 1)

echo [1/4] Installing dependencies...
call npm install || exit /b 1

echo [2/4] Generating native Android project...
call npx expo prebuild -p android --non-interactive || exit /b 1

echo [3/4] Building debug APK...
cd android
call gradlew.bat assembleDebug || exit /b 1
cd ..

echo [4/4] Done.
set APK=android\app\build\outputs\apk\debug\app-debug.apk
if exist "%APK%" (
  echo APK: %CD%\%APK%
) else (
  echo [WARN] APK not found at expected path. Check android\app\build\outputs\apk\
)
endlocal
