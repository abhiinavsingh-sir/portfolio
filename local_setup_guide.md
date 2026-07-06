# Local Development Setup Guide

This guide will help you set up the YouTube Video Summarizer application for local development, specifically addressing Neon PostgreSQL database connection issues.

## Common Connection Errors

If you see errors like:

```
at file:///opt/render/project/src/node_modules/@neondatabase/serverless/index.mjs:1345:74
at process.processTicksAndRejections (node:internal/process/task_queues:105:5)
at async NeonPreparedQuery.execute
```

These are typically related to Neon database connection issues in a local environment.

## Solution: Local Database Configuration

### Option 1: Create a Local PostgreSQL Database (Recommended)

The most reliable solution is to use a local PostgreSQL database for development:

1. **Install PostgreSQL locally**:
   - Windows: [PostgreSQL Installer](https://www.postgresql.org/download/windows/)
   - Mac: `brew install postgresql`
   - Linux: `sudo apt install postgresql`

2. **Create a local database**:
   ```bash
   psql -U postgres
   CREATE DATABASE youtube_summarizer;
   \q
   ```

3. **Update your `.env` file** with local database credentials:
   ```
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/youtube_summarizer
   PGHOST=localhost
   PGPORT=5432
   PGUSER=postgres
   PGPASSWORD=your_password
   PGDATABASE=youtube_summarizer
   ```

4. **Initialize the database schema**:
   ```bash
   npm run db:push
   ```

### Option 2: Modified Neon Connection for Local Development

If you must use Neon in local development:

1. **Replace your `server/db.ts` file** with `server/db.local.ts` that has better error handling:

   ```javascript
   import { Pool, neonConfig } from '@neondatabase/serverless';
   import { drizzle } from 'drizzle-orm/neon-serverless';
   import ws from "ws";
   import * as schema from "@shared/schema";

   // Configure Neon for WebSocket support
   neonConfig.webSocketConstructor = ws;

   // Check for database URL
   if (!process.env.DATABASE_URL) {
     throw new Error(
       "DATABASE_URL must be set. Did you forget to provision a database?",
     );
   }

   // Enhanced connection options for local development
   export const pool = new Pool({ 
     connectionString: process.env.DATABASE_URL,
     // Increase connection timeout for local development
     connect_timeout: 10, 
     // Add connection retry logic
     max_retries: 5,
     // Connection retry delay in milliseconds
     retry_delay: 500,
   });

   // Connection error handling
   pool.on('error', (err) => {
     console.error('Unexpected error on idle client', err);
     process.exit(-1);
   });

   // Health check function 
   export async function checkDatabaseConnection() {
     try {
       const client = await pool.connect();
       console.log('Database connection successful');
       client.release();
       return true;
     } catch (error) {
       console.error('Database connection failed:', error);
       return false;
     }
   }

   export const db = drizzle(pool, { schema });
   ```

2. **Update package.json** to add a script that uses the local config:
   ```json
   "scripts": {
     "dev:local": "cross-env NODE_ENV=development tsx server/index-local.ts"
   }
   ```

3. **Create server/index-local.ts**:
   ```typescript
   import './index.ts';
   import { checkDatabaseConnection } from './db.local';
   
   // Check database connection on startup
   checkDatabaseConnection().then(connected => {
     if (!connected) {
       console.error('Failed to connect to database. Check your configuration.');
       process.exit(1);
     }
   });
   ```

4. **Install cross-env**:
   ```bash
   npm install --save-dev cross-env
   ```

5. **Start the application with**:
   ```bash
   npm run dev:local
   ```

## Issues with Neon in Local Development

Neon Serverless PostgreSQL is designed for serverless environments and uses WebSockets for connection pooling. This can cause issues in local development:

1. **Connection timeouts**: Local development doesn't have the same WebSocket handling as serverless platforms
2. **IP restrictions**: Your local IP might not be allowed in Neon's security settings
3. **Pooling issues**: Connection pooling works differently in local environments

## Additional Troubleshooting

### 1. Check Neon Dashboard Settings

If using Neon:
1. Log into your Neon dashboard
2. Go to your project settings
3. Check IP restrictions and ensure your IP is allowed
4. Enable development mode if available

### 2. Test Database Connection

Test your connection with a simple script:

```javascript
// test-db.js
const { Pool } = require('@neondatabase/serverless');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function testConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log('Connection successful:', result.rows[0]);
    client.release();
  } catch (err) {
    console.error('Connection error:', err);
  } finally {
    await pool.end();
  }
}

testConnection();
```

Run with:
```bash
node test-db.js
```

### 3. SSL Configuration

Sometimes SSL settings need adjustment:

```javascript
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Only use in development
  },
});
```

## Environment Variables Reference

Your `.env` file should contain:

```
# Database connection
DATABASE_URL=postgresql://user:password@host:port/database

# For local PostgreSQL
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=your_password
PGDATABASE=youtube_summarizer

# API Keys
GEMINI_API_KEY=your_gemini_api_key

# Authentication
SESSION_SECRET=your_random_session_secret
```

## Start Development

After configuration:

1. Run the application with proper environment variables
2. Test user registration and login
3. Verify database connections are working

If you experience persistent issues, consider using a local PostgreSQL database for development and Neon only for production.