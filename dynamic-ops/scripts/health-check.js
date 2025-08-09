#!/usr/bin/env node

const axios = require('axios');

const services = [
  { name: 'Chat Service', url: 'http://localhost:3001/health' },
  { name: 'Classifier Service', url: 'http://localhost:3002/health' },
  { name: 'Wooba Integration', url: 'http://localhost:3003/health' },
  { name: 'Context Service', url: 'http://localhost:3004/health' },
  { name: 'Frontend', url: 'http://localhost:3000' }
];

async function checkService(service) {
  try {
    const response = await axios.get(service.url, { timeout: 5000 });
    return {
      name: service.name,
      status: 'healthy',
      statusCode: response.status,
      responseTime: response.headers['x-response-time'] || 'N/A'
    };
  } catch (error) {
    return {
      name: service.name,
      status: 'unhealthy',
      error: error.message,
      statusCode: error.response?.status || 'N/A'
    };
  }
}

async function healthCheckAll() {
  console.log('🏥 Dynamic Ops - Health Check\n');
  
  const results = await Promise.all(services.map(checkService));
  
  let allHealthy = true;
  
  results.forEach(result => {
    const icon = result.status === 'healthy' ? '✅' : '❌';
    console.log(`${icon} ${result.name}: ${result.status.toUpperCase()}`);
    
    if (result.status === 'healthy') {
      console.log(`   Status Code: ${result.statusCode}`);
      if (result.responseTime !== 'N/A') {
        console.log(`   Response Time: ${result.responseTime}`);
      }
    } else {
      console.log(`   Error: ${result.error}`);
      allHealthy = false;
    }
    console.log('');
  });
  
  if (allHealthy) {
    console.log('🎉 All services are healthy!');
    process.exit(0);
  } else {
    console.log('⚠️  Some services are not healthy');
    process.exit(1);
  }
}

healthCheckAll().catch(error => {
  console.error('❌ Health check failed:', error.message);
  process.exit(1);
});