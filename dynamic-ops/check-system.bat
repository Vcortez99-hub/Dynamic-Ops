@echo off
setlocal enabledelayedexpansion

:: Dynamic Ops - System Check Script
:: =================================

color 0B
title Dynamic Ops - Verificacao do Sistema

echo.
echo  ======================================================
echo  ^|              DYNAMIC OPS - SYSTEM CHECK           ^|
echo  ^|         Verificando Status de Todos Servicos      ^|
echo  ======================================================
echo.

:: Verificar se estamos no diretório correto
if not exist "package.json" (
    echo [ERRO] Nao encontrei package.json. Execute este script na pasta do projeto!
    pause
    exit /b 1
)

echo [INFO] Verificando status do sistema...
echo.

:: Verificar containers Docker
echo ┌── CONTAINERS DOCKER ────────────────────────────────┐
docker ps --filter "name=dynamic-ops" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" 2>nul
if errorlevel 1 (
    echo │ ❌ Nenhum container rodando                          │
) else (
    echo │ ✅ Containers encontrados                            │
)
echo └─────────────────────────────────────────────────────┘
echo.

:: Health Check dos serviços
echo ┌── HEALTH CHECK DOS SERVICOS ────────────────────────┐

:: Frontend
echo │ Frontend (3000):
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo │ ❌ http://localhost:3000 - OFFLINE
) else (
    echo │ ✅ http://localhost:3000 - ONLINE
)

:: Chat Service
echo │ Chat Service (3001):
curl -s http://localhost:3001/health >nul 2>&1
if errorlevel 1 (
    echo │ ❌ http://localhost:3001/health - OFFLINE
) else (
    echo │ ✅ http://localhost:3001/health - ONLINE
)

:: Classifier Service
echo │ Classifier Service (3002):
curl -s http://localhost:3002/health >nul 2>&1
if errorlevel 1 (
    echo │ ❌ http://localhost:3002/health - OFFLINE
) else (
    echo │ ✅ http://localhost:3002/health - ONLINE
)

:: Wooba Integration
echo │ Wooba Integration (3003):
curl -s http://localhost:3003/health >nul 2>&1
if errorlevel 1 (
    echo │ ❌ http://localhost:3003/health - OFFLINE
) else (
    echo │ ✅ http://localhost:3003/health - ONLINE
)

:: Context Service
echo │ Context Service (3004):
curl -s http://localhost:3004/health >nul 2>&1
if errorlevel 1 (
    echo │ ❌ http://localhost:3004/health - OFFLINE
) else (
    echo │ ✅ http://localhost:3004/health - ONLINE
)

echo └─────────────────────────────────────────────────────┘
echo.

:: Verificar banco de dados
echo ┌── BANCO DE DADOS ────────────────────────────────────┐

:: MongoDB
echo │ MongoDB (27017):
powershell -command "try { $conn = New-Object System.Net.Sockets.TcpClient('localhost', 27017); $conn.Close(); 'OK' } catch { 'FAIL' }" | findstr "OK" >nul
if errorlevel 1 (
    echo │ ❌ MongoDB - OFFLINE
) else (
    echo │ ✅ MongoDB - ONLINE
)

:: Redis
echo │ Redis (6379):
powershell -command "try { $conn = New-Object System.Net.Sockets.TcpClient('localhost', 6379); $conn.Close(); 'OK' } catch { 'FAIL' }" | findstr "OK" >nul
if errorlevel 1 (
    echo │ ❌ Redis - OFFLINE
) else (
    echo │ ✅ Redis - ONLINE
)

echo └─────────────────────────────────────────────────────┘
echo.

:: Executar health check oficial
echo ┌── HEALTH CHECK OFICIAL ──────────────────────────────┐
npm run health:check
echo └─────────────────────────────────────────────────────┘
echo.

:: Verificar logs recentes
echo ┌── LOGS RECENTES ─────────────────────────────────────┐
echo │ Deseja ver os logs dos ultimos 10 minutos? (s/n)     │
echo └─────────────────────────────────────────────────────┘
set /p "showLogs="

if /i "!showLogs!"=="s" (
    echo.
    echo [INFO] Mostrando logs recentes...
    echo ┌── LOGS ──────────────────────────────────────────────┐
    docker-compose logs --tail=20 --since=10m 2>nul
    echo └─────────────────────────────────────────────────────┘
)

echo.
echo  ======================================================
echo  ^|                   OPCOES                           ^|
echo  ======================================================
echo.
echo  🚀 Iniciar sistema:     start-sprint1.bat
echo  🛑 Parar sistema:       stop-sprint1.bat  
echo  📊 Ver logs:            npm run docker:logs
echo  🔄 Reiniciar:           npm run docker:down ^&^& npm run docker:up
echo  ⚡ Ativar Sprint 2:     npm run activate:sprint2
echo.
echo  🌐 URLs de Teste:
echo     Frontend:        http://localhost:3000
echo     API Health:      http://localhost:3001/health
echo.

echo Pressione qualquer tecla para finalizar...
pause >nul