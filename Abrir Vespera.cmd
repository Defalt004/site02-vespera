@echo off
setlocal
title Vespera Skin Lab - site local
pushd "%~dp0" || goto :falha_pasta

if "%PORT%"=="" set "PORT=4174"
set "URL=http://127.0.0.1:%PORT%/"

if not exist "dist\index.html" goto :sem_dist

rem Prefere o Python; sem ele, usa o Node.
set "SERVIDOR="
python --version >nul 2>&1 && set "SERVIDOR=python"
if not defined SERVIDOR (
    where node.exe >nul 2>&1 && set "SERVIDOR=node"
)
if not defined SERVIDOR goto :sem_servidor

rem Se o site ja estiver no ar nessa porta, so abre o navegador.
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing '%URL%' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
    echo O site ja esta no ar em %URL%
    if not "%ABRIR_SEM_NAVEGADOR%"=="1" start "" "%URL%"
    popd
    exit /b 0
)

if not "%ABRIR_SEM_NAVEGADOR%"=="1" (
    rem Abre o navegador assim que o servidor responder.
    start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i = 0; $i -lt 100; $i++) { try { Invoke-WebRequest -UseBasicParsing '%URL%' -TimeoutSec 1 | Out-Null; Start-Process '%URL%'; break } catch { Start-Sleep -Milliseconds 300 } }"
)

echo.
echo Vespera Skin Lab no ar em %URL% (servidor: %SERVIDOR%)
echo Para encerrar, feche esta janela (ou aperte Ctrl+C).
echo.
if "%SERVIDOR%"=="python" (
    python -m http.server %PORT% --bind 127.0.0.1 -d dist
) else (
    node scripts\serve.mjs
)
if errorlevel 1 goto :falha_servidor
popd
exit /b 0

:sem_dist
echo A pasta dist\ nao foi encontrada. Baixe o projeto completo novamente.
goto :falha
:sem_servidor
echo Nem Python nem Node.js foram encontrados. Instale um deles (https://www.python.org ou https://nodejs.org) e abra este arquivo novamente.
goto :falha
:falha_servidor
echo O servidor parou com erro. Se a porta %PORT% estiver ocupada, feche o outro programa ou defina outra porta (set PORT=5000) e abra de novo.
:falha
popd
if not "%ABRIR_SEM_PAUSA%"=="1" pause
exit /b 1
:falha_pasta
echo Nao foi possivel abrir a pasta do projeto.
if not "%ABRIR_SEM_PAUSA%"=="1" pause
exit /b 1
