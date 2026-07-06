# Fixing YouTube Subtitle Extraction Issues

This guide addresses issues with YouTube subtitle extraction when running the application in different environments (local, Render, etc.).

## Understanding the Issue

When you see logs like:
```
No English subtitles available, trying other languages...
Trying to fetch subtitles in Auto-generated...
No subtitles found in Auto-generated
...
Trying to fetch subtitles in Hindi...
Found subtitles in Hindi
```

This indicates that the application is successfully connecting to YouTube, but it can't find the subtitles in your preferred language.

## Common Causes and Solutions

### 1. YouTube API Access Restrictions

YouTube's API may behave differently based on the IP address or region from which you're accessing it.

**Solution**:
- Ensure your IP isn't being rate-limited by YouTube
- Try using a VPN to access from a different region
- If using Render, try a different region for your deployment

### 2. Package Version Differences

The `youtube-transcript` package might behave differently across environments due to version differences.

**Solution**:
- Lock the package version in package.json:
  ```json
  "dependencies": {
    "youtube-transcript": "^1.0.6"  // Use the exact version that works on Replit
  }
  ```
- Reinstall dependencies: `npm install`

### 3. YouTube's Subtitle Availability

YouTube may serve different subtitles based on detection of your environment/region.

**Solution**:
- Add logging to your subtitle extraction code to better understand what's happening:

```javascript
// In server/youtube.ts
export async function getVideoSubtitles(videoId: string): Promise<{ text: string; language: string }> {
  console.log(`Attempting to get subtitles for video ID: ${videoId}`);
  
  const languages = [
    'en', 'auto', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'ja', 'ko', 'zh-Hans', 'zh-Hant', 'hi'
  ];
  
  const languageNames = [
    'English', 'Auto-generated', 'Spanish', 'French', 'German', 'Italian', 
    'Portuguese', 'Russian', 'Japanese', 'Korean', 'Chinese (Simplified)', 
    'Chinese (Traditional)', 'Hindi'
  ];
  
  // Try English first
  console.log('Trying to fetch English subtitles first...');
  try {
    const transcript = await YoutubeTranscript.fetchTranscript(videoId, { lang: 'en' });
    if (transcript && transcript.length > 0) {
      console.log('English subtitles found successfully');
      return {
        text: transcript.map(item => item.text).join(' '),
        language: 'English'
      };
    }
  } catch (error) {
    console.log(`Error fetching English subtitles: ${error.message}`);
  }
  
  console.log('No English subtitles available, trying other languages...');
  
  // Try other languages
  for (let i = 1; i < languages.length; i++) {
    const lang = languages[i];
    const langName = languageNames[i];
    
    console.log(`Trying to fetch subtitles in ${langName}...`);
    
    try {
      // For auto, don't specify language
      const transcript = lang === 'auto' 
        ? await YoutubeTranscript.fetchTranscript(videoId)
        : await YoutubeTranscript.fetchTranscript(videoId, { lang });
      
      if (transcript && transcript.length > 0) {
        console.log(`Found subtitles in ${langName}`);
        return {
          text: transcript.map(item => item.text).join(' '),
          language: langName
        };
      }
    } catch (error) {
      console.log(`No subtitles found in ${langName}`);
    }
  }
  
  throw new Error('No subtitles available for this video in any supported language');
}
```

### 4. Test Script for YouTube Transcript Extraction

Create a standalone test script to verify YouTube transcript extraction works independently of your application:

```javascript
// test-youtube.js
const { YoutubeTranscript } = require('youtube-transcript');

async function testTranscript(videoId) {
  try {
    console.log(`Testing transcript extraction for video ID: ${videoId}`);
    
    // Try auto first
    console.log('Trying auto detection...');
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);
    
    if (transcript && transcript.length > 0) {
      console.log('Transcript found!');
      console.log(`Number of subtitle entries: ${transcript.length}`);
      console.log('First few entries:');
      console.log(transcript.slice(0, 3));
      return;
    }
  } catch (error) {
    console.error('Error extracting transcript:', error.message);
  }
  
  console.log('Failed to extract transcript');
}

// Test with a known video ID
const videoId = 'rUYmvYhtT9s'; // Replace with your test video ID
testTranscript(videoId);
```

Run with:
```bash
node test-youtube.js
```

### 5. Proxy Configuration for YouTube Access

Some environments might require proxy settings to access YouTube properly:

```javascript
// Add to your youtube.ts or create a proxy.ts file

const setupProxy = () => {
  // Only apply in certain environments
  if (process.env.NODE_ENV === 'production') {
    // HTTP/HTTPS proxy setup
    process.env.HTTP_PROXY = process.env.PROXY_URL;
    process.env.HTTPS_PROXY = process.env.PROXY_URL;
    
    // No proxy for certain addresses
    process.env.NO_PROXY = 'localhost,127.0.0.1';
    
    console.log('Proxy configured for production environment');
  }
};

// Call this at application startup
setupProxy();
```

Add to your environment:
```
PROXY_URL=http://your-proxy-server:port
```

### 6. Direct HTTP Fetch as Fallback

If all else fails, implement a fallback approach using direct HTTP requests:

```javascript
// Add to youtube.ts as a fallback method

async function getSubtitlesFallback(videoId: string): Promise<string> {
  try {
    console.log('Attempting fallback subtitle extraction method...');
    
    // First get video page
    const response = await fetch(`https://www.youtube.com/watch?v=${videoId}`);
    const html = await response.text();
    
    // Extract player response data (contains caption information)
    const playerResponseMatch = html.match(/"playerResponse":(\{.*?\}\}\})+/);
    if (!playerResponseMatch || !playerResponseMatch[1]) {
      throw new Error('Could not extract player response data');
    }
    
    // Try to parse the player response
    try {
      const playerResponse = JSON.parse(playerResponseMatch[1]);
      const captionTracks = playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
      
      if (!captionTracks || captionTracks.length === 0) {
        throw new Error('No caption tracks found');
      }
      
      // Get the base URL of the first available caption track
      const captionUrl = captionTracks[0].baseUrl;
      
      // Fetch the caption data
      const captionResponse = await fetch(captionUrl);
      const captionXml = await captionResponse.text();
      
      // Parse the XML to extract text
      // Simple regex-based extraction, could use a proper XML parser
      const textLines = captionXml.match(/<text[^>]*>([^<]+)<\/text>/g)
        ?.map(line => {
          const match = line.match(/<text[^>]*>([^<]+)<\/text>/);
          return match ? match[1] : '';
        })
        .join(' ');
      
      if (!textLines) {
        throw new Error('Failed to extract text from captions');
      }
      
      console.log('Fallback method successfully extracted subtitles');
      return textLines;
    } catch (parseError) {
      console.error('Error parsing player response:', parseError);
      throw parseError;
    }
  } catch (error) {
    console.error('Fallback subtitle extraction failed:', error);
    throw error;
  }
}

// Modify getVideoSubtitles to use this as a last resort
export async function getVideoSubtitles(videoId: string): Promise<{ text: string; language: string }> {
  try {
    // Try normal method first
    // ... existing code ...
  } catch (error) {
    console.log('All language attempts failed, trying fallback method...');
    try {
      const text = await getSubtitlesFallback(videoId);
      return { text, language: 'Fallback' };
    } catch (fallbackError) {
      console.error('Fallback method also failed:', fallbackError);
      throw new Error('Could not extract subtitles by any method');
    }
  }
}
```

## YouTube Transcript API Limitations

The YouTube Transcript API doesn't use the official YouTube API but scrapes the website, which means:

1. It may break with YouTube updates
2. It can behave differently across environments
3. It may be affected by YouTube's region-specific behavior

## Environment-Specific Solutions

### For Local Development

1. Install the exact same package versions as on Replit
2. Run in development mode with proper debugging:
   ```bash
   DEBUG=youtube-transcript* npm run dev
   ```
3. Try disabling any VPN/proxy you might be using

### For Render Deployment

1. Use a buildpack or add build commands to reinstall the youtube-transcript package:
   ```
   npm uninstall youtube-transcript
   npm install youtube-transcript@latest
   ```
2. Add environment variables:
   ```
   NODE_ENV=production
   DEBUG=youtube-transcript*
   ```
3. Try deploying to a different region

## Testing Multiple Videos

Test with different videos to determine if the issue is specific to certain videos:

```javascript
const testVideos = [
  'rUYmvYhtT9s', // Your current test video
  'dQw4w9WgXcQ', // A popular video likely to have subtitles
  'hFZFjoX2cGg', // Another popular video
  // Add more video IDs to test
];

for (const videoId of testVideos) {
  testTranscript(videoId);
}
```

## Creating a More Robust Solution

For a production environment, consider:

1. Caching successful subtitle extractions
2. Implementing multiple fallback methods
3. Adding a UI indication when subtitles couldn't be found in the preferred language

By implementing these solutions, you should be able to resolve the subtitle extraction issues across different environments.