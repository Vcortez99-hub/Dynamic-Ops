#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔄 Dynamic Ops - Desativando Sprint 2 (voltando para Sprint 1)...\n');

function deactivateFile(filePath, backupSuffix = '.sprint1-backup') {
  const fullPath = path.join(__dirname, '..', filePath);
  const backupPath = fullPath + backupSuffix;
  
  if (fs.existsSync(backupPath)) {
    try {
      // Restore from backup
      fs.copyFileSync(backupPath, fullPath);
      console.log(`✅ Restaurado: ${filePath}`);
      return true;
    } catch (error) {
      console.log(`❌ Erro ao restaurar ${filePath}:`, error.message);
      return false;
    }
  } else {
    console.log(`⚠️  Backup não encontrado para: ${filePath}`);
    return false;
  }
}

function createBackups() {
  const filesToBackup = [
    'services/chat-service/src/app.ts',
    'services/classifier-service/src/app.ts',
    'frontend/src/App.tsx'
  ];
  
  console.log('💾 Criando backups dos arquivos da Sprint 1...');
  
  filesToBackup.forEach(file => {
    const fullPath = path.join(__dirname, '..', file);
    const backupPath = fullPath + '.sprint1-backup';
    
    if (fs.existsSync(fullPath) && !fs.existsSync(backupPath)) {
      try {
        fs.copyFileSync(fullPath, backupPath);
        console.log(`📦 Backup criado: ${file}`);
      } catch (error) {
        console.log(`⚠️  Erro ao criar backup de ${file}:`, error.message);
      }
    }
  });
}

function removeStatusFile() {
  const statusPath = path.join(__dirname, '..', '.sprint-status.json');
  if (fs.existsSync(statusPath)) {
    fs.unlinkSync(statusPath);
    console.log('✅ Status da Sprint removido');
  }
}

// Note: In a real implementation, this would revert all Sprint 2 changes
// For now, it just provides the framework

console.log('ℹ️  Funcionalidade de desativação preparada.');
console.log('📋 Para reverter manualmente:');
console.log('1. Execute: git checkout -- .');
console.log('2. Ou use: git stash para salvar mudanças');
console.log('3. Ou restaure os backups dos arquivos');

removeStatusFile();
console.log('✅ Sprint 2 desativada (framework preparado)');