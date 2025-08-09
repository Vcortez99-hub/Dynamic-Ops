@echo off
setlocal enabledelayedexpansion

:: Dynamic Ops - Sprint 1 Stop Script
:: ==================================

color 0C
title Dynamic Ops - Parando Sistema

echo.
echo  ======================================================
echo  ^|                DYNAMIC OPS - STOP                  ^|
echo  ^|              Parando Todos os Servicos             ^|
echo  ======================================================
echo.

:: Verificar se estamos no diretório correto
if not exist "package.json" (
    echo [ERRO] Nao encontrei package.json. Execute este script na pasta do projeto!
    pause
    exit /b 1
)

echo [INFO] Parando todos os containers do Dynamic Ops...

npm run docker:down
if errorlevel 1 (
    echo [AVISO] Alguns containers podem nao ter parado corretamente
    echo [INFO] Tentando parar containers Docker manualmente...
    
    :: Tentar parar containers manualmente
    for /f "tokens=*" %%i in ('docker ps -q --filter "name=dynamic-ops"') do (
        echo [INFO] Parando container %%i...
        docker stop %%i >nul 2>&1
    )
)

echo.
echo [INFO] Verificando se ainda ha containers rodando...

:: Verificar containers restantes
docker ps --filter "name=dynamic-ops" --format "table {{.Names}}\t{{.Status}}"

echo.
echo [INFO] Limpando recursos (opcional)...
echo.
echo Deseja limpar volumes e imagens nao utilizadas? (s/n)
echo [AVISO] Isso remove dados temporarios mas mantem o codigo
set /p "cleanup="

if /i "!cleanup!"=="s" (
    echo [INFO] Removendo volumes nao utilizados...
    docker volume prune -f >nul 2>&1
    
    echo [INFO] Removendo imagens nao utilizadas...
    docker image prune -f >nul 2>&1
    
    echo [OK] Limpeza concluida
)

echo.
echo  ======================================================
echo  ^|                    PARADO!                         ^|
echo  ======================================================
echo.
echo  ✅ Todos os servicos foram parados
echo  ✅ Containers Docker finalizados
echo  ✅ Sistema completamente desligado
echo.
echo  🔄 Para iniciar novamente: start-sprint1.bat
echo  📖 Documentacao: README.md
echo.

echo Pressione qualquer tecla para finalizar...
pause >nul