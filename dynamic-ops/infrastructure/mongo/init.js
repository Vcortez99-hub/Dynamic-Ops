// MongoDB initialization script for Dynamic Ops
// This script runs when MongoDB container starts for the first time

print("🚀 Dynamic Ops - MongoDB Initialization");

// Switch to dynamic-ops database
db = db.getSiblingDB('dynamic-ops');

print("📊 Creating collections and indexes...");

// ==============================================
// USERS COLLECTION
// ==============================================
db.createCollection('users');

// Indexes for users
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "role": 1, "active": 1 });
db.users.createIndex({ "department": 1 });
db.users.createIndex({ "createdAt": 1 });

print("✅ Users collection created with indexes");

// Create default admin user
db.users.insertOne({
    email: "admin@dynamic.com",
    name: "Administrator",
    role: "admin", 
    department: "operacoes",
    active: true,
    permissions: [
        "chat:read", 
        "chat:write",
        "quotes:read", 
        "quotes:admin",
        "reports:read", 
        "reports:write",
        "users:read", 
        "users:write",
        "admin:write"
    ],
    createdAt: new Date(),
    updatedAt: new Date()
});

print("👤 Default admin user created");

// ==============================================
// SESSIONS COLLECTION
// ==============================================
db.createCollection('sessions');

// Indexes for sessions
db.sessions.createIndex({ "sessionId": 1 }, { unique: true });
db.sessions.createIndex({ "userId": 1, "status": 1 });
db.sessions.createIndex({ 
    "lastActivity": 1 
}, { 
    expireAfterSeconds: 2592000  // 30 days TTL
});

print("✅ Sessions collection created with indexes");

// ==============================================
// MESSAGES COLLECTION
// ==============================================
db.createCollection('messages');

// Indexes for messages
db.messages.createIndex({ "messageId": 1 }, { unique: true });
db.messages.createIndex({ "sessionId": 1, "timestamp": 1 });
db.messages.createIndex({ "userId": 1, "timestamp": -1 });
db.messages.createIndex({ "intent": 1, "timestamp": -1 });
db.messages.createIndex({ 
    "timestamp": 1 
}, { 
    expireAfterSeconds: 7776000  // 90 days TTL
});

print("✅ Messages collection created with indexes");

// ==============================================
// QUOTES COLLECTION  
// ==============================================
db.createCollection('quotes');

// Indexes for quotes
db.quotes.createIndex({ "quoteId": 1 }, { unique: true });
db.quotes.createIndex({ "sessionId": 1, "createdAt": -1 });
db.quotes.createIndex({ "userId": 1, "createdAt": -1 });
db.quotes.createIndex({ 
    "searchParameters.origem": 1, 
    "searchParameters.destino": 1 
});
db.quotes.createIndex({ "cached": 1, "cacheExpiry": 1 });
db.quotes.createIndex({ "type": 1, "status": 1 });
db.quotes.createIndex({ 
    "createdAt": 1 
}, { 
    expireAfterSeconds: 604800  // 7 days TTL
});

print("✅ Quotes collection created with indexes");

// ==============================================
// WOOBA_REQUESTS COLLECTION
// ==============================================
db.createCollection('wooba_requests');

// Indexes for wooba_requests  
db.wooba_requests.createIndex({ "requestId": 1 }, { unique: true });
db.wooba_requests.createIndex({ "timestamp": -1 });
db.wooba_requests.createIndex({ "success": 1, "timestamp": -1 });
db.wooba_requests.createIndex({ "endpoint": 1, "timestamp": -1 });
db.wooba_requests.createIndex({ 
    "timestamp": 1 
}, { 
    expireAfterSeconds: 2592000  // 30 days TTL
});

print("✅ Wooba requests collection created with indexes");

// ==============================================
// CONVERSATION_CONTEXTS COLLECTION
// ==============================================
db.createCollection('conversation_contexts');

// Indexes for conversation_contexts
db.conversation_contexts.createIndex({ "sessionId": 1 }, { unique: true });
db.conversation_contexts.createIndex({ "userId": 1, "lastActivity": -1 });
db.conversation_contexts.createIndex({ "status": 1, "lastActivity": -1 });
db.conversation_contexts.createIndex({ 
    "lastActivity": 1 
}, { 
    expireAfterSeconds: 604800  // 7 days TTL
});

print("✅ Conversation contexts collection created with indexes");

// ==============================================
// AUDIT_LOGS COLLECTION
// ==============================================
db.createCollection('audit_logs');

// Indexes for audit logs
db.audit_logs.createIndex({ "userId": 1, "timestamp": -1 });
db.audit_logs.createIndex({ "action": 1, "timestamp": -1 });
db.audit_logs.createIndex({ "level": 1, "timestamp": -1 });
db.audit_logs.createIndex({ "sessionId": 1, "timestamp": -1 });
db.audit_logs.createIndex({ 
    "timestamp": 1 
}, { 
    expireAfterSeconds: 15552000  // 180 days TTL
});

print("✅ Audit logs collection created with indexes");

// ==============================================
// PERFORMANCE OPTIMIZATION
// ==============================================

// Set profiling for slow queries (> 100ms)
db.setProfilingLevel(1, { slowms: 100 });

print("🔍 Database profiling enabled for queries > 100ms");

// ==============================================
// DATABASE STATS
// ==============================================

print("\n📈 Database Statistics:");
print("Collections created:", db.getCollectionNames().length);
print("Indexes created: ~30 indexes across all collections");

// Show collection stats
db.getCollectionNames().forEach(function(collection) {
    var stats = db[collection].stats();
    print("Collection:", collection, "- Documents:", stats.count);
});

print("\n🎉 Dynamic Ops MongoDB initialization completed successfully!");
print("🔐 Admin user: admin@dynamic.com");
print("📚 Ready for development environment");

// ==============================================
// SAMPLE DATA FOR DEVELOPMENT
// ==============================================

print("\n🌱 Creating sample data for development...");

// Sample operator user
db.users.insertOne({
    email: "operador@dynamic.com",
    name: "João Operador",
    role: "operator",
    department: "operacoes", 
    active: true,
    permissions: ["chat:read", "chat:write", "quotes:read"],
    createdAt: new Date(),
    updatedAt: new Date()
});

// Sample supervisor user
db.users.insertOne({
    email: "supervisor@dynamic.com",
    name: "Maria Supervisora",
    role: "supervisor",
    department: "operacoes",
    active: true,
    permissions: [
        "chat:read", 
        "chat:write", 
        "quotes:read",
        "reports:read", 
        "users:read"
    ],
    createdAt: new Date(),
    updatedAt: new Date()
});

print("👥 Sample users created for development");

print("\n✨ MongoDB setup completed! Ready to start Dynamic Ops services.");