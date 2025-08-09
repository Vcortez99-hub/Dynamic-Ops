const fs = require('fs');
const path = require('path');

console.log('🚀 Activating Sprint 3 - Advanced Wooba Integration...\n');

// Files to process for Sprint 3 activation
const filesToProcess = [
  // Wooba Integration Service
  'services/wooba-integration/src/app.ts',
  'services/wooba-integration/src/services/cache.service.ts',
  'services/wooba-integration/src/services/quote-processor.service.ts',
  'services/wooba-integration/src/services/quote-formatter.service.ts',
  'services/wooba-integration/src/services/wooba-client.service.ts',
  'services/wooba-integration/src/routes/wooba.routes.ts',
  
  // Enhanced frontend components (if needed)
  // 'frontend/src/components/QuoteDisplay.tsx',
  // 'frontend/src/components/QuoteFilters.tsx',
];

// Configuration files to update
const configFiles = [
  'package.json',
  '.env.example'
];

let processedFiles = 0;
let errors = [];

function activateFile(filePath) {
  try {
    const fullPath = path.join(__dirname, '..', filePath);
    
    if (!fs.existsSync(fullPath)) {
      console.warn(`⚠️  File not found: ${filePath}`);
      return false;
    }

    let content = fs.readFileSync(fullPath, 'utf8');
    let modified = false;

    // Remove Sprint 3 comment blocks
    const originalContent = content;
    content = content.replace(/\/\* SPRINT 3 - UNCOMMENT TO ACTIVATE[\s\S]*?\n([\s\S]*?)\n\*\//g, (match, innerContent) => {
      modified = true;
      // Remove the comment wrapper but keep the content
      return innerContent;
    });

    // Handle single line sprint 3 comments
    content = content.replace(/\/\/ SPRINT 3 - UNCOMMENT TO ACTIVATE[^\n]*\n/g, '');

    if (modified) {
      fs.writeFileSync(fullPath, content, 'utf8');
      console.log(`✅ Activated: ${filePath}`);
      processedFiles++;
      return true;
    } else {
      console.log(`ℹ️  No Sprint 3 code found in: ${filePath}`);
      return false;
    }

  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    errors.push({ file: filePath, error: error.message });
    return false;
  }
}

function updatePackageJson() {
  try {
    const packagePath = path.join(__dirname, '..', 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    
    // Add Sprint 3 activation script
    if (!packageJson.scripts['activate:sprint3']) {
      packageJson.scripts['activate:sprint3'] = 'node scripts/activate-sprint3.js';
    }
    
    // Add deactivation script
    if (!packageJson.scripts['deactivate:sprint3']) {
      packageJson.scripts['deactivate:sprint3'] = 'echo "Sprint 3 deactivation not yet implemented"';
    }
    
    fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2), 'utf8');
    console.log('✅ Updated package.json scripts');
    
  } catch (error) {
    console.error('❌ Error updating package.json:', error.message);
    errors.push({ file: 'package.json', error: error.message });
  }
}

function updateEnvExample() {
  try {
    const envPath = path.join(__dirname, '..', '.env.example');
    let envContent = '';
    
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }
    
    // Add Sprint 3 environment variables if not present
    const sprint3Vars = [
      '# Sprint 3 - Wooba Integration',
      'WOOBA_API_KEY=your-wooba-api-key',
      'WOOBA_API_URL=https://api.wooba.com.br/v1',
      'WOOBA_TIMEOUT=30000',
      'WOOBA_MAX_RETRIES=3',
      ''
    ].join('\n');
    
    if (!envContent.includes('WOOBA_API_KEY')) {
      envContent += '\n' + sprint3Vars;
      fs.writeFileSync(envPath, envContent, 'utf8');
      console.log('✅ Updated .env.example with Sprint 3 variables');
    } else {
      console.log('ℹ️  .env.example already contains Sprint 3 variables');
    }
    
  } catch (error) {
    console.error('❌ Error updating .env.example:', error.message);
    errors.push({ file: '.env.example', error: error.message });
  }
}

// Main activation process
console.log('📁 Processing Sprint 3 files...\n');

// Process all files
filesToProcess.forEach(filePath => {
  activateFile(filePath);
});

console.log('\n📝 Updating configuration files...\n');

// Update configuration files
updatePackageJson();
updateEnvExample();

// Summary
console.log('\n' + '='.repeat(50));
console.log('🎉 Sprint 3 Activation Summary:');
console.log('='.repeat(50));
console.log(`✅ Files processed: ${processedFiles}`);
console.log(`❌ Errors: ${errors.length}`);

if (errors.length > 0) {
  console.log('\n❌ Errors encountered:');
  errors.forEach(({ file, error }) => {
    console.log(`   - ${file}: ${error}`);
  });
}

console.log('\n🔧 Next Steps:');
console.log('1. Configure your .env file with Wooba API credentials:');
console.log('   - WOOBA_API_KEY=your-actual-api-key');
console.log('   - WOOBA_API_URL=https://api.wooba.com.br/v1');
console.log('');
console.log('2. Restart your services:');
console.log('   npm run docker:down && npm run docker:up');
console.log('');
console.log('3. Test the advanced Wooba integration:');
console.log('   - Intelligent caching system');
console.log('   - Advanced quote processing');
console.log('   - Rich quote formatting');
console.log('   - Comprehensive error handling');
console.log('');
console.log('4. Check service health:');
console.log('   curl http://localhost:3003/api/wooba/health');
console.log('');
console.log('🎯 Sprint 3 Features Now Active:');
console.log('   ⚡ Intelligent caching with Redis');
console.log('   🔍 Advanced quote processing with retries');
console.log('   📊 Rich quote formatting with recommendations');
console.log('   🛡️  Comprehensive error handling');
console.log('   📈 Cache statistics and warm-up');
console.log('   🔗 Full Wooba API integration');
console.log('');
console.log('📚 Documentation: See SPRINT3-ACTIVATION-GUIDE.md');

if (processedFiles > 0 && errors.length === 0) {
  console.log('\n🎉 Sprint 3 successfully activated!');
  process.exit(0);
} else if (errors.length > 0) {
  console.log('\n⚠️  Sprint 3 activated with some errors. Please review and fix them.');
  process.exit(1);
} else {
  console.log('\n⚠️  No Sprint 3 code found to activate. Make sure you have the correct files.');
  process.exit(1);
}