@echo off
setlocal enabledelayedexpansion

:: Dynamic Ops - Sprint 1 Starter Script
:: ====================================

color 0A
title Dynamic Ops - Sprint 1 Setup

echo.
echo  ======================================================
echo  ^|                DYNAMIC OPS - SPRINT 1              ^|
echo  ^|            Iniciando Sistema Completo              ^|
echo  ======================================================
echo.

:: Verificar se estamos no diretório correto
if not exist "package.json" (
    echo [ERRO] Nao encontrei package.json. Execute este script na pasta do projeto!
    echo.
    echo Exemplo: cd "C:\Users\User\Documents\Projeto Devskin -\dynamic-ops"
    echo          start-sprint1.bat
    echo.
    pause
    exit /b 1
)

echo [INFO] Verificando pre-requisitos...

:: Verificar Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado! Instale o Node.js 18+ primeiro.
    echo        Download: https://nodejs.org/
    pause
    exit /b 1
) else (
    echo [OK] Node.js encontrado
)

:: Verificar Docker
docker --version >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Docker nao encontrado! Instale o Docker Desktop primeiro.
    echo        Download: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
) else (
    echo [OK] Docker encontrado
)

:: Verificar se Docker está rodando
docker ps >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Docker nao esta rodando! Inicie o Docker Desktop primeiro.
    pause
    exit /b 1
) else (
    echo [OK] Docker rodando
)

echo.
echo [STEP 1/6] Configurando ambiente...

:: Configurar .env se não existir
if not exist ".env" (
    if exist ".env.example" (
        echo [INFO] Criando arquivo .env a partir do exemplo...
        copy ".env.example" ".env" >nul
        echo [OK] Arquivo .env criado
    ) else (
        echo [INFO] Criando arquivo .env basico...
        echo # Dynamic Ops - Sprint 1 Configuration > .env
        echo NODE_ENV=development >> .env
        echo PORT=3000 >> .env
        echo MONGODB_URI=mongodb://localhost:27017/dynamic-ops >> .env
        echo REDIS_URI=redis://localhost:6379 >> .env
        echo [OK] Arquivo .env criado
    )
) else (
    echo [OK] Arquivo .env ja existe
)

echo.
echo [STEP 2/6] Instalando dependencias...
echo [INFO] Isso pode demorar alguns minutos na primeira vez...

npm run install:all
if errorlevel 1 (
    echo [ERRO] Falha na instalacao das dependencias!
    pause
    exit /b 1
)
echo [OK] Dependencias instaladas

echo.
echo [STEP 3/6] Parando containers antigos (se existirem)...
npm run docker:down >nul 2>&1
echo [OK] Containers antigos parados

echo.
echo [STEP 4/6] Iniciando todos os servicos...
echo [INFO] Subindo MongoDB, Redis, NGINX e 4 microservicos...

npm run docker:up
if errorlevel 1 (
    echo [ERRO] Falha ao iniciar containers!
    echo [INFO] Tentando novamente...
    timeout /t 3 >nul
    npm run docker:up
    if errorlevel 1 (
        echo [ERRO] Falha persistente! Verifique os logs.
        pause
        exit /b 1
    )
)

echo [OK] Containers iniciados
echo [INFO] Aguardando servicos ficarem prontos...

:: Aguardar os serviços iniciarem (30 segundos)
for /l %%i in (1,1,30) do (
    set /p "=." <nul
    timeout /t 1 >nul
)
echo.

echo.
echo [STEP 5/6] Verificando saude dos servicos...

npm run health:check
if errorlevel 1 (
    echo [AVISO] Alguns servicos podem ainda estar inicializando...
    echo [INFO] Aguardando mais um pouco...
    timeout /t 10 >nul
    npm run health:check
)

echo.
echo [STEP 6/6] Abrindo aplicacao no navegador...

:: Abrir navegador automaticamente
start http://localhost:3000

echo.
echo  ======================================================
echo  ^|                    SUCESSO!                        ^|
echo  ======================================================
echo.
echo  🎉 Sprint 1 esta rodando!
echo.
echo  📱 Frontend:           http://localhost:3000
echo  🔧 Chat Service:       http://localhost:3001/health
echo  🤖 Classifier:         http://localhost:3002/health  
echo  ✈️  Wooba Integration:  http://localhost:3003/health
echo  💾 Context Service:    http://localhost:3004/health
echo.
echo  ⚙️  Para ver logs:      npm run docker:logs
echo  🛑 Para parar:         npm run docker:down  
echo  🚀 Ativar Sprint 2:    npm run activate:sprint2
echo.
echo  📖 Documentacao completa: README.md
echo.

:: Perguntar se quer ver os logs
echo Deseja ver os logs dos servicos? (s/n)
set /p "showLogs="
if /i "!showLogs!"=="s" (
    echo.
    echo [INFO] Mostrando logs (Ctrl+C para sair)...
    timeout /t 2 >nul
    npm run docker:logs
)

echo.
echo ✅ Sprint 1 configurada e rodando!
echo ✅ Agora voce pode testar o sistema no navegador
echo.
echo Pressione qualquer tecla para finalizar...
pause >nul