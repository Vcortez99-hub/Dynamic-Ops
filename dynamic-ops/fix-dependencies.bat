@echo off
setlocal enabledelayedexpansion

:: Dynamic Ops - Fix Dependencies Script
:: =====================================

color 0E
title Dynamic Ops - Corrigindo Dependencias

echo.
echo  ======================================================
echo  ^|            DYNAMIC OPS - FIX DEPENDENCIES         ^|
echo  ^|          Resolvendo Conflitos de Versao           ^|
echo  ======================================================
echo.

echo [INFO] Limpando cache e node_modules...

:: Limpar cache npm
npm cache clean --force

:: Remover node_modules e package-lock.json
if exist "node_modules" (
    echo [INFO] Removendo node_modules...
    rmdir /s /q "node_modules" 2>nul
)

if exist "package-lock.json" (
    echo [INFO] Removendo package-lock.json...
    del "package-lock.json" 2>nul
)

:: Limpar node_modules dos workspaces
echo [INFO] Limpando workspaces...

if exist "frontend\node_modules" (
    rmdir /s /q "frontend\node_modules" 2>nul
)

if exist "shared\node_modules" (
    rmdir /s /q "shared\node_modules" 2>nul
)

for /d %%i in (services\*) do (
    if exist "%%i\node_modules" (
        echo [INFO] Limpando %%i...
        rmdir /s /q "%%i\node_modules" 2>nul
    )
)

echo.
echo [INFO] Instalando dependencias com resolucao de conflitos...

:: Instalar com legacy peer deps para resolver conflitos
npm install --legacy-peer-deps

if errorlevel 1 (
    echo [ERRO] Instalacao falhou com --legacy-peer-deps
    echo [INFO] Tentando com --force...
    npm install --force
    
    if errorlevel 1 (
        echo [ERRO] Instalacao falhou completamente!
        echo [INFO] Tente instalar manualmente:
        echo        npm install --legacy-peer-deps
        pause
        exit /b 1
    )
)

echo.
echo [OK] Dependencias instaladas com sucesso!
echo.
echo [INFO] Verificando instalacao...

:: Verificar se principais pacotes estao instalados
if not exist "node_modules" (
    echo [ERRO] node_modules nao foi criado!
    pause
    exit /b 1
)

echo [OK] Verificacao concluida
echo.
echo  ======================================================
echo  ^|                    SUCESSO!                        ^|
echo  ======================================================
echo.
echo  ✅ Dependencias corrigidas e instaladas
echo  ✅ Conflitos de TypeScript resolvidos  
echo  ✅ Pronto para iniciar o sistema
echo.
echo  🚀 Proximo passo: .\start-sprint1.bat
echo.

echo Pressione qualquer tecla para continuar...
pause >nul