#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Dynamic Ops - Ativando Sprint 2...\n');

// Files to process for Sprint 2 activation
const filesToProcess = [
  // Chat Service
  'services/chat-service/src/app.ts',
  'services/chat-service/src/services/socket.service.ts',
  'services/chat-service/src/routes/chat.routes.ts',
  'services/chat-service/src/controllers/chat.controller.ts',
  
  // Classifier Service
  'services/classifier-service/src/app.ts',
  'services/classifier-service/src/services/openai.service.ts',
  
  // Frontend
  'frontend/src/App.tsx',
  'frontend/src/pages/ChatPage.tsx',
];

function activateFile(filePath) {
  const fullPath = path.join(__dirname, '..', filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  Arquivo não encontrado: ${filePath}`);
    return false;
  }

  try {
    let content = fs.readFileSync(fullPath, 'utf8');
    
    // Remove comment blocks for Sprint 2
    content = content.replace(/\/\* SPRINT 2 - UNCOMMENT TO ACTIVATE[\s\S]*?\*\//g, (match) => {
      // Extract the content inside the comment block
      const innerContent = match.replace(/^\/\* SPRINT 2 - UNCOMMENT TO ACTIVATE[^\n]*\n/, '')
                                .replace(/\*\/$/, '');
      return innerContent;
    });
    
    // Remove single line Sprint 2 comments
    content = content.replace(/\/\/ SPRINT 2 - UNCOMMENT TO ACTIVATE[^\n]*\n/g, '');
    
    fs.writeFileSync(fullPath, content);
    console.log(`✅ Ativado: ${filePath}`);
    return true;
    
  } catch (error) {
    console.log(`❌ Erro ao processar ${filePath}:`, error.message);
    return false;
  }
}

function updatePackageJson() {
  try {
    const packageJsonPath = path.join(__dirname, '..', 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    // Add Sprint 2 specific scripts
    packageJson.scripts['deactivate:sprint2'] = 'node scripts/deactivate-sprint2.js';
    packageJson.scripts['status:sprint'] = 'node scripts/sprint-status.js';
    
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
    console.log('✅ Package.json atualizado');
    
  } catch (error) {
    console.log('⚠️  Erro ao atualizar package.json:', error.message);
  }
}

function updateEnvExample() {
  try {
    const envPath = path.join(__dirname, '..', '.env.example');
    let envContent = fs.readFileSync(envPath, 'utf8');
    
    // Add Sprint 2 specific environment variables
    if (!envContent.includes('SPRINT_VERSION')) {
      envContent += `\n# ==============================================\n# SPRINT CONFIGURATION\n# ==============================================\nSPRINT_VERSION=2\nSPRINT_FEATURES_ENABLED=true\n`;
      
      fs.writeFileSync(envPath, envContent);
      console.log('✅ .env.example atualizado com variáveis da Sprint 2');
    }
    
  } catch (error) {
    console.log('⚠️  Erro ao atualizar .env.example:', error.message);
  }
}

function createStatusFile() {
  const statusFile = {
    currentSprint: 2,
    activatedAt: new Date().toISOString(),
    features: {
      chatService: true,
      classifierService: true,
      frontendChat: true,
      authentication: true,
      websockets: true
    },
    version: '1.0.0-sprint2'
  };
  
  fs.writeFileSync(
    path.join(__dirname, '..', '.sprint-status.json'),
    JSON.stringify(statusFile, null, 2)
  );
  
  console.log('✅ Status da Sprint 2 salvo');
}

// Main activation process
async function main() {
  let activatedCount = 0;
  let totalCount = filesToProcess.length;
  
  console.log(`📝 Processando ${totalCount} arquivos...\n`);
  
  for (const file of filesToProcess) {
    if (activateFile(file)) {
      activatedCount++;
    }
  }
  
  console.log(`\n📊 Resumo: ${activatedCount}/${totalCount} arquivos processados\n`);
  
  // Update configuration files
  updatePackageJson();
  updateEnvExample();
  createStatusFile();
  
  console.log('🎉 Sprint 2 ativada com sucesso!');
  console.log('\n📋 Próximos passos:');
  console.log('1. ✅ Configure suas API keys no .env.local:');
  console.log('   - OPENAI_API_KEY=sk-your-key');
  console.log('   - WOOBA_API_KEY=your-key');
  console.log('');
  console.log('2. ✅ Reinstale dependências:');
  console.log('   npm run install:all');
  console.log('');
  console.log('3. ✅ Reinicie os serviços:');
  console.log('   npm run docker:down && npm run docker:up');
  console.log('');
  console.log('4. ✅ Teste o novo chat:');
  console.log('   http://localhost:3000');
  console.log('');
  console.log('🔄 Para reverter: npm run deactivate:sprint2');
}

// Run the activation
main().catch(error => {
  console.error('❌ Erro na ativação da Sprint 2:', error);
  process.exit(1);
});