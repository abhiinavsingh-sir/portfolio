# Deploying to Render

This guide covers the steps for deploying the YouTube Video Summarizer with Gemini AI application to Render.com.

## Prerequisites

- A Render.com account (sign up at https://render.com)
- A Neon PostgreSQL database (sign up at https://neon.tech)
- Your Google Gemini API key

## Setup Process

### 1. Create a Neon PostgreSQL Database

1. Sign up or log in to Neon (https://neon.tech)
2. Create a new project (e.g., "youtube-summarizer")
3. Once created, find and save your database connection string
   - It will look like: `postgresql://user:password@endpoint/database`

### 2. Deploy to Render

1. Log in to your Render account
2. Click "New" and select "Web Service"
3. Connect your GitHub repository
4. Configure your web service:
   - **Name**: youtube-video-summarizer (or your preferred name)
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start:prod`
   - **Environment Variables**:
     ```
     DATABASE_URL=your_neon_database_url
     GEMINI_API_KEY=your_gemini_api_key
     SESSION_SECRET=random_secure_string
     NODE_ENV=production
     ```
5. Click "Create Web Service"

### 3. Troubleshooting Database Connections

If you see errors like:

```
at file:///opt/render/project/src/node_modules/@neondatabase/serverless/index.mjs:1345:74
at process.processTicksAndRejections (node:internal/process/task_queues:105:5)
at async NeonPreparedQuery.execute (file:///opt/render/project/src/node_modules/drizzle-orm/neon-serverless/session.js:76:20)
```

Double-check that:

1. Your DATABASE_URL is correctly formatted
2. Your Neon database is in an active state
3. The IP of your Render service is allowed in Neon's IP restrictions (if you've enabled them)

### 4. Render-Specific Configuration

Create a `render.yaml` file in your repository root:

```yaml
services:
  - type: web
    name: youtube-video-summarizer
    env: node
    buildCommand: npm install && npm run build
    startCommand: npm run start:prod
    envVars:
      - key: DATABASE_URL
        sync: false
      - key: GEMINI_API_KEY
        sync: false
      - key: SESSION_SECRET
        generateValue: true
      - key: NODE_ENV
        value: production
```

### 5. Add Database CORS Settings

In your Neon dashboard:

1. Go to your project settings
2. Find the CORS section
3. Add Render's domain to allowed origins:
   - `https://youtube-video-summarizer.onrender.com`
   - (Use your actual Render URL)

## Verify Deployment

After deployment:

1. Visit your Render URL
2. Try registering a new account and logging in 
3. Verify that YouTube video summarization works
4. Check database connection in Render logs

## Common Issues

### Connection Timeouts

If you see database connection timeouts, add these environment variables:

```
PGCONNECTION_TIMEOUT=15
PGPOOL_MAX_SIZE=10
PGPOOL_IDLE_TIMEOUT=30000
```

### WebSocket Errors

For WebSocket connection errors:

1. Make sure your Neon database supports WebSockets
2. Check that `ws` package is installed
3. Verify that `neonConfig.webSocketConstructor = ws` is properly set in your db.ts

### Render Memory Limits

If your service crashes due to memory limits:

1. Upgrade your Render plan or
2. Optimize server memory usage by adding:
   ```
   NODE_OPTIONS=--max-old-space-size=512
   ```