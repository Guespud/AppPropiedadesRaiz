// Initialize MongoDB with empty structure (collections and indexes) without inserting sample data.
// This script is executed automatically by the official MongoDB Docker image on first container start.
// It creates the target database and the "Properties" collection, plus a few helpful indexes.

(function() {
  try {
    const dbName = process.env.MONGO_INITDB_DATABASE || 'CleanArchitectureDb';
    const collectionName = 'Properties';

    // Switch to target DB
    const dbRef = db.getSiblingDB(dbName);

    // Create collection if it does not exist
    const exists = dbRef.getCollectionInfos({ name: collectionName });
    if (!exists || exists.length === 0) {
      dbRef.createCollection(collectionName);
    }

    // Create idempotent indexes useful for queries used by the app
    // Note: createIndex is idempotent; if the same index exists, it's a no-op.
    dbRef[collectionName].createIndex({ name: 1 }, { name: 'idx_name_asc' });
    dbRef[collectionName].createIndex({ addressProperty: 1 }, { name: 'idx_address_asc' });
    dbRef[collectionName].createIndex({ priceProperty: 1 }, { name: 'idx_price_asc' });

    // Optional: text index for name/address searches (not required)
    // dbRef[collectionName].createIndex({ name: 'text', addressProperty: 'text' }, { name: 'idx_text_name_address' });

    print(`[init] Database "${dbName}" initialized with collection "${collectionName}" and indexes.`);
  } catch (e) {
    print(`[init] Error initializing database structure: ${e}`);
  }
})();
