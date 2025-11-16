/**
 * Fix MongoDB email index to be sparse
 * This allows multiple users to have null/undefined email values
 * 
 * Run this once to fix the database index:
 * node src/scripts/fixEmailIndex.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function fixEmailIndex() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Get the User collection
    const db = mongoose.connection.db;
    const collection = db.collection('users');

    // Drop existing email index if it exists
    try {
      await collection.dropIndex('email_1');
      console.log('✅ Dropped existing email_1 index');
    } catch (error) {
      if (error.code === 27) {
        console.log('ℹ️  email_1 index does not exist, skipping drop');
      } else {
        throw error;
      }
    }

    // Create sparse unique index on email
    await collection.createIndex(
      { email: 1 },
      { 
        unique: true, 
        sparse: true,
        name: 'email_1'
      }
    );
    console.log('✅ Created sparse unique index on email field');

    console.log('\n✅ Email index fixed successfully!');
    console.log('   Multiple users can now have null/undefined email values.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing email index:', error);
    process.exit(1);
  }
}

fixEmailIndex();

