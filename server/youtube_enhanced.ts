import axios from 'axios';
import { YouTubeVideoInfo } from '@shared/schema';
import * as cheerio from 'cheerio';
import { getSubtitles as getYouTubeCaptions } from 'youtube-captions-scraper';

// YouTube regex for extracting video ID
const YOUTUBE_REGEX = /^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/|shorts\/)|(?:(?:watch)?\?v(?:i)?=|\&v(?:i)?=))([^#\&\?]*).*/;

// YouTube API key from environment variables
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

// YouTube Data API v3 base URL
const YOUTUBE_API_BASE_URL = 'https://www.googleapis.com/youtube/v3';

// Languages to try for captions in order of preference
const LANGUAGES_TO_TRY = [
  { code: 'en', name: 'English' },
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'auto', name: 'Auto-generated' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh-Hans', name: 'Chinese (Simplified)' },
  { code: 'zh-Hant', name: 'Chinese (Traditional)' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ar', name: 'Arabic' }
];

export async function extractYouTubeId(url: string): Promise<string | null> {
  const match = url.match(YOUTUBE_REGEX);
  return match && match[1] ? match[1] : null;
}

export async function getVideoInfo(videoId: string): Promise<Partial<YouTubeVideoInfo>> {
  try {
    // Use a more robust approach for fetching video info
    try {
      // First try oEmbed API
      const oembedResponse = await axios.get(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
      
      return {
        videoId,
        title: oembedResponse.data.title,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        channelName: oembedResponse.data.author_name,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      };
    } catch (oembedError) {
      console.log('oEmbed API failed, trying scraping fallback...');
      
      // Fallback to scraping the video page
      const response = await axios.get(`https://www.youtube.com/watch?v=${videoId}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      const $ = cheerio.load(response.data);
      const title = $('meta[property="og:title"]').attr('content') || 'Unknown Title';
      const channelName = $('meta[property="og:site_name"]').attr('content') || 'YouTube';
      
      return {
        videoId,
        title,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        channelName,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      };
    }
  } catch (error) {
    console.error('Error fetching video info:', error);
    
    // Return minimal info if all methods fail
    return {
      videoId,
      title: 'Video Title Not Available',
      url: `https://www.youtube.com/watch?v=${videoId}`,
      channelName: 'Channel Name Not Available',
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    };
  }
}

// Fallback method using YouTube Data API v3
async function getSubtitlesViaAPI(videoId: string): Promise<{ text: string; language: string }> {
  try {
    if (!YOUTUBE_API_KEY) {
      throw new Error('YouTube API key is not configured');
    }

    console.log('Attempting to get subtitles via YouTube Data API v3...');
    
    // 1. First get video details to check caption availability
    const videoDetailsUrl = `${YOUTUBE_API_BASE_URL}/videos?part=contentDetails,snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`;
    const videoDetailsResponse = await axios.get(videoDetailsUrl);
    
    if (!videoDetailsResponse.data.items || videoDetailsResponse.data.items.length === 0) {
      throw new Error('Video not found or not accessible via YouTube API');
    }
    
    const videoDetails = videoDetailsResponse.data.items[0];
    const hasCaptions = videoDetails.contentDetails.caption === 'true';
    const title = videoDetails.snippet.title;
    const channelTitle = videoDetails.snippet.channelTitle;
    
    console.log(`Video titled "${title}" by ${channelTitle} has captions: ${hasCaptions}`);
    
    // 2. Get captions for the video
    // Unfortunately, the YouTube Data API doesn't directly provide caption text content
    // We still need to make a secondary request to get the actual captions
    
    // Try to get available caption tracks
    const captionsListUrl = `${YOUTUBE_API_BASE_URL}/captions?part=snippet&videoId=${videoId}&key=${YOUTUBE_API_KEY}`;
    const captionsListResponse = await axios.get(captionsListUrl);
    
    if (!captionsListResponse.data.items || captionsListResponse.data.items.length === 0) {
      console.log('No captions found via YouTube API, falling back to alternative method');
      // If no captions found via API, try direct access to the timedtext API
      return await getSubtitlesViaDirect(videoId);
    }
    
    // Find the best caption track (prefer English, then auto-generated, then first available)
    const captionTracks = captionsListResponse.data.items;
    let bestTrack = null;
    
    // Try to find English track
    bestTrack = captionTracks.find((track: any) => 
      track.snippet.language === 'en' && track.snippet.trackKind !== 'ASR'
    );
    
    // If no English, try auto-generated English
    if (!bestTrack) {
      bestTrack = captionTracks.find((track: any) => 
        track.snippet.language === 'en' && track.snippet.trackKind === 'ASR'
      );
    }
    
    // If still no track, try any non-auto-generated track
    if (!bestTrack) {
      bestTrack = captionTracks.find((track: any) => track.snippet.trackKind !== 'ASR');
    }
    
    // If still no track, just use the first one
    if (!bestTrack && captionTracks.length > 0) {
      bestTrack = captionTracks[0];
    }
    
    if (!bestTrack) {
      console.log('No suitable caption track found, trying direct timedtext API');
      return await getSubtitlesViaDirect(videoId);
    }
    
    const trackLanguage = bestTrack.snippet.language;
    const trackName = bestTrack.snippet.name;
    console.log(`Using caption track: ${trackName} (${trackLanguage})`);
    
    // Unfortunately, the YouTube Data API doesn't provide the actual caption content
    // We need to use the timedtext API directly
    return await getSubtitlesViaDirect(videoId, trackLanguage);
    
  } catch (error: any) {
    console.error('YouTube API subtitle extraction failed:', error);
    const errorMsg = error instanceof Error ? error.message : String(error);
    // Don't throw here, let it try the direct method
    console.log('Falling back to direct timedtext API...');
    return await getSubtitlesViaDirect(videoId);
  }
}

// Direct timedtext API approach as another fallback
async function getSubtitlesViaDirect(videoId: string, langCode?: string): Promise<{ text: string; language: string }> {
  try {
    console.log(`Attempting to get subtitles via direct timedtext API ${langCode ? 'for language ' + langCode : ''}...`);
    
    // Try multiple languages if not specified
    const languages = langCode 
      ? [{ code: langCode, name: LANGUAGES_TO_TRY.find(l => l.code === langCode)?.name || langCode }] 
      : LANGUAGES_TO_TRY;
    
    // Try multiple formats and user agents for better compatibility across environments
    const userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1'
    ];
    
    const formats = ['', 'json3', 'vtt', 'srv1', 'srv3'];
    
    // Try each language
    for (const lang of languages) {
      // Try each format
      for (const fmt of formats) {
        // Try each user agent
        for (const userAgent of userAgents) {
          try {
            // Construct URL with format if specified
            const fmtParam = fmt ? `&fmt=${fmt}` : '';
            const url = `https://www.youtube.com/api/timedtext?lang=${lang.code}&v=${videoId}${fmtParam}`;
            
            console.log(`Trying direct API with language ${lang.code} and format ${fmt || 'default'}`);
            
            const response = await axios.get(url, {
              headers: {
                'User-Agent': userAgent,
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept': 'application/json, text/plain, */*',
                'Referer': `https://www.youtube.com/watch?v=${videoId}`,
                'Origin': 'https://www.youtube.com'
              },
              timeout: 5000 // Set timeout to avoid hanging
            });
            
            if (response.data) {
              // Handle based on format
              if (typeof response.data === 'string' && response.data.includes('<text')) {
                // XML format
                return parseTimedTextXML(response.data, lang.name);
              } else if (typeof response.data === 'object' && response.data.events) {
                // JSON format
                const events = response.data.events;
                const textSegments = events
                  .filter((event: any) => event.segs && Array.isArray(event.segs))
                  .flatMap((event: any) => event.segs.map((seg: any) => seg.utf8 || '').filter(Boolean));
                
                if (textSegments.length > 0) {
                  const text = textSegments.join(' ');
                  console.log(`Successfully extracted ${textSegments.length} caption segments in JSON format for ${lang.name}`);
                  return { text, language: lang.name };
                }
              } else if (typeof response.data === 'string' && response.data.includes('WEBVTT')) {
                // WebVTT format
                const lines = response.data.split('\n');
                const textLines = lines
                  .filter(line => !line.includes('-->') && !line.includes('WEBVTT') && line.trim())
                  .map(line => line.trim());
                
                if (textLines.length > 0) {
                  const text = textLines.join(' ');
                  console.log(`Successfully extracted ${textLines.length} caption segments in WebVTT format for ${lang.name}`);
                  return { text, language: lang.name };
                }
              }
            }
          } catch (error) {
            // Just continue to next combination
            console.log(`Failed combination: lang=${lang.code}, fmt=${fmt}, UA variant`);
          }
        }
      }
    }
    
    // If we get here, try auto-captions with same approach
    console.log('No captions returned, trying auto-captions...');
    
    for (const lang of languages) {
      for (const fmt of formats) {
        for (const userAgent of userAgents) {
          try {
            const fmtParam = fmt ? `&fmt=${fmt}` : '';
            const url = `https://www.youtube.com/api/timedtext?lang=${lang.code}&v=${videoId}&kind=asr${fmtParam}`;
            
            const response = await axios.get(url, {
              headers: {
                'User-Agent': userAgent,
                'Accept-Language': 'en-US,en;q=0.9',
                'Referer': `https://www.youtube.com/watch?v=${videoId}`,
                'Origin': 'https://www.youtube.com'
              },
              timeout: 5000
            });
            
            if (response.data) {
              if (typeof response.data === 'string' && response.data.includes('<text')) {
                return parseTimedTextXML(response.data, `${lang.name} (Auto-generated)`);
              } else if (typeof response.data === 'object' && response.data.events) {
                const events = response.data.events;
                const textSegments = events
                  .filter((event: any) => event.segs && Array.isArray(event.segs))
                  .flatMap((event: any) => event.segs.map((seg: any) => seg.utf8 || '').filter(Boolean));
                
                if (textSegments.length > 0) {
                  const text = textSegments.join(' ');
                  console.log(`Successfully extracted ${textSegments.length} auto-caption segments in JSON format for ${lang.name}`);
                  return { text, language: `${lang.name} (Auto-generated)` };
                }
              } else if (typeof response.data === 'string' && response.data.includes('WEBVTT')) {
                const lines = response.data.split('\n');
                const textLines = lines
                  .filter(line => !line.includes('-->') && !line.includes('WEBVTT') && line.trim())
                  .map(line => line.trim());
                
                if (textLines.length > 0) {
                  const text = textLines.join(' ');
                  console.log(`Successfully extracted ${textLines.length} auto-caption segments in WebVTT format for ${lang.name}`);
                  return { text, language: `${lang.name} (Auto-generated)` };
                }
              }
            }
          } catch (error) {
            // Continue to next combination
          }
        }
      }
    }
    
    // Last resort: try to scrape the HTML for captions
    console.log('Attempting to scrape captions from HTML with enhanced methods...');
    
    // Try multiple HTML scraping strategies
    for (const userAgent of [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.212 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Safari/605.1.15'
    ]) {
      try {
        // Use a more comprehensive set of headers to bypass restrictions
        const response = await axios.get(`https://www.youtube.com/watch?v=${videoId}`, {
          headers: {
            'User-Agent': userAgent,
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'Cache-Control': 'no-cache',
            'Cookie': 'CONSENT=YES+cb; YSC=DwKYl4-q_Yo; VISITOR_INFO1_LIVE=random-value'
          },
          timeout: 8000
        });
        
        const html = response.data;
        
        // Try multiple patterns to find player data
        // 1. Try ytInitialPlayerResponse pattern
        let playerResponse = null;
        const patterns = [
          /ytInitialPlayerResponse\s*=\s*({.+?});/,
          /var\s+ytInitialPlayerResponse\s*=\s*({.+?});/,
          /window\["ytInitialPlayerResponse"\]\s*=\s*({.+?});/,
          /window\.__INITIAL_PLAYER_RESPONSE__\s*=\s*({.+?});/,
          /"playerResponse":\s*({.*?}}+)[\s,]/,
          /"captions":\s*({.*?"captionTracks".*?})/
        ];
        
        for (const pattern of patterns) {
          const match = html.match(pattern);
          if (match && match[1]) {
            try {
              // Clean up the string if needed
              let jsonStr = match[1];
              jsonStr = jsonStr.replace(/\\"/g, '"').replace(/\\\\/g, '\\');
              playerResponse = JSON.parse(jsonStr);
              if (playerResponse) break;
            } catch (e: any) {
              console.log(`Failed to parse pattern match: ${e.message || 'Unknown error'}`);
            }
          }
        }
        
        // If still no player response, try direct captionTracks extraction
        if (!playerResponse) {
          // Use a regex without the 's' flag (which needs ES2018)
        const captionTracksMatch = html.match(/"captionTracks":\s*\[([^]*?)\]/);  // [^] matches any char including newline
          if (captionTracksMatch && captionTracksMatch[1]) {
            const baseUrlMatches = captionTracksMatch[1].match(/"baseUrl":\s*"([^"]+)"/g);
            
            if (baseUrlMatches && baseUrlMatches.length > 0) {
              for (const baseUrlMatch of baseUrlMatches) {
                const url = baseUrlMatch.match(/"baseUrl":\s*"([^"]+)"/)[1].replace(/\\u0026/g, '&');
                
                try {
                  const captionResponse = await axios.get(url);
                  if (captionResponse.data && typeof captionResponse.data === 'string' && captionResponse.data.includes('<text')) {
                    // Try to extract language from the URL
                    const langMatch = url.match(/lang=([^&]+)/);
                    const lang = langMatch ? langMatch[1] : 'unknown';
                    const languageName = LANGUAGES_TO_TRY.find(l => l.code === lang)?.name || lang;
                    
                    return parseTimedTextXML(captionResponse.data, `${languageName} (HTML-extracted)`);
                  }
                } catch (captionError: any) {
                  console.log(`Failed to fetch caption from URL: ${captionError.message || 'Unknown error'}`);
                }
              }
            }
          }
        }
        
        if (!playerResponse) {
          continue; // Try next user agent if no player response found
        }
        
        // Extract captions data
        let captionTracks = playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
        
        // Alternative paths in the response object
        if (!captionTracks && playerResponse?.streamingData?.adaptiveFormats) {
          console.log('Trying alternative extraction path');
        }
        
        if (!captionTracks || !Array.isArray(captionTracks) || captionTracks.length === 0) {
          continue; // Try next user agent if no caption tracks found
        }
        
        // Find a suitable caption track - first try English
        let captionTrack = captionTracks.find((track: any) => track.languageCode === 'en');
        
        // If no English, try our languages in order
        if (!captionTrack) {
          for (const lang of LANGUAGES_TO_TRY) {
            captionTrack = captionTracks.find((track: any) => track.languageCode === lang.code);
            if (captionTrack) break;
          }
        }
        
        // If still no match, take first available
        if (!captionTrack) {
          captionTrack = captionTracks[0];
        }
        
        // Get the caption URL
        const captionUrl = captionTrack.baseUrl;
        
        if (!captionUrl) {
          continue; // Try next user agent if no caption URL found
        }
        
        // Fetch the captions
        const captionResponse = await axios.get(captionUrl);
        const language = captionTrack.name?.simpleText || 'HTML-extracted';
        
        return parseTimedTextXML(captionResponse.data, language);
      } catch (htmlError: any) {
        console.log(`HTML scraping with user agent "${userAgent.substring(0, 20)}..." failed: ${htmlError.message || 'Unknown error'}`);
        // Continue to next user agent
      }
    }
    
    // Very last resort: try to scrape basic video metadata using cheerio
    try {
      console.log('Attempting last-resort HTML scraping with cheerio...');
      
      const response = await axios.get(`https://www.youtube.com/watch?v=${videoId}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.212 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
          'Pragma': 'no-cache'
        }
      });
      
      const $ = cheerio.load(response.data);
      
      // Get video title and description at minimum
      const title = $('meta[property="og:title"]').attr('content') || $('title').text();
      const description = $('meta[property="og:description"]').attr('content') || '';
      const channelName = $('link[itemprop="name"]').attr('content') || '';
      
      if (title) {
        console.log('Successfully scraped basic video metadata as fallback');
        return {
          text: `Title: ${title}. Channel: ${channelName}. Description: ${description}.`,
          language: 'None (Using Video Metadata)'
        };
      }
    } catch (cheerioError) {
      console.error('Cheerio extraction also failed:', cheerioError);
    }
    
    throw new Error('No auto-captions available');
    
  } catch (error: any) {
    console.error('Direct timedtext API approach failed:', error);
    throw error;
  }
}

// Helper function to parse timedtext XML
function parseTimedTextXML(xml: string, language: string): { text: string; language: string } {
  const textSegments: string[] = [];
  
  // Parse the XML to extract text
  const textMatches = xml.match(/<text[^>]*>(.*?)<\/text>/g);
  
  if (!textMatches || textMatches.length === 0) {
    throw new Error('No text segments found in captions XML');
  }
  
  for (const match of textMatches) {
    // Extract inner text content
    const textContent = match.replace(/<[^>]+>/g, '');
    
    // Replace HTML entities
    const decodedText = textContent
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    
    if (decodedText.trim()) {
      textSegments.push(decodedText);
    }
  }
  
  if (textSegments.length === 0) {
    throw new Error('Failed to extract text segments from captions');
  }
  
  console.log(`Successfully extracted ${textSegments.length} subtitle segments via timedtext API`);
  
  return {
    text: textSegments.join(' '),
    language: language
  };
}

// Custom wrapper for getYouTubeCaptions that adds retries and environment-specific handling
async function getYouTubeCaptionsWithRetry(options: { videoID: string; lang: string }): Promise<any[]> {
  // Detect environment
  const isProduction = process.env.NODE_ENV === 'production';
  const isReplit = process.env.REPL_ID !== undefined;
  
  // Different approaches for different environments
  const maxRetries = 2;
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      // Set different user agents based on environment to bypass potential restrictions
      if (attempt === 1) {
        // On first retry, use a different User-Agent
        process.env.YOUTUBE_CAPTIONS_USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36';
      } else if (attempt === 2) {
        // On second retry, use another User-Agent
        process.env.YOUTUBE_CAPTIONS_USER_AGENT = 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1';
      }
      
      // Add a slight delay on retries to avoid rate limiting
      if (attempt > 0) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
      
      // Try to get captions
      const captions = await getYouTubeCaptions(options);
      
      // If successful, return the captions
      if (captions && captions.length > 0) {
        return captions;
      }
      
      // If empty array returned, continue to next retry
      console.log(`Empty captions array returned on attempt ${attempt + 1}, retrying...`);
    } catch (error: any) {
      lastError = error;
      console.log(`Error on attempt ${attempt + 1}: ${error.message}`);
      
      // If it's a parsing error, try different approach
      if (error.message.includes('Could not find captions') || 
          error.message.includes('parse') || 
          error.message.includes('Cannot read')) {
        console.log('Detected parser error, trying different approach on next retry');
      }
    }
  }
  
  // If we reach here, all retries failed
  throw lastError || new Error('Failed to get captions after multiple attempts');
}

// Get subtitles using youtube-captions-scraper
async function getSubtitlesViaCaptionScraper(videoId: string): Promise<{ text: string; language: string }> {
  try {
    console.log('Attempting to get subtitles via youtube-captions-scraper...');
    
    // Try each language in order
    for (const lang of LANGUAGES_TO_TRY) {
      try {
        console.log(`Trying to fetch subtitles in ${lang.name} using youtube-captions-scraper...`);
        
        // Use our enhanced wrapper function
        const captions = await getYouTubeCaptionsWithRetry({
          videoID: videoId,
          lang: lang.code
        });
        
        if (captions && captions.length > 0) {
          // Extract text from captions
          const text = captions.map((caption: { text: string }) => caption.text).join(' ');
          console.log(`Successfully found ${captions.length} caption segments in ${lang.name} using youtube-captions-scraper`);
          return {
            text,
            language: lang.name
          };
        }
      } catch (err: any) {
        console.log(`Failed to get subtitles in ${lang.name} using youtube-captions-scraper: ${err.message}`);
        // Continue to next language
      }
    }
    
    // Special case: Try with specific video data extraction if all languages failed
    try {
      console.log('Trying specialized extraction method for difficult videos...');
      
      // Make a custom request to get video page
      const response = await axios.get(`https://www.youtube.com/watch?v=${videoId}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
          'Cookie': 'CONSENT=YES+cb; YSC=DwKYl4-q_Yo'  // Basic consent cookie to get more content
        }
      });
      
      const html = response.data;
      
      // Look for caption tracks in the page source (using [^]* instead of .*? with s flag)
      const captionTrackMatch = html.match(/"captionTracks":\s*\[([^]*?)\]/);
      if (captionTrackMatch && captionTrackMatch[1]) {
        const captionTrackData = captionTrackMatch[1];
        
        // Extract the baseUrl for captions
        const baseUrlMatch = captionTrackData.match(/"baseUrl":\s*"([^"]+)"/);
        if (baseUrlMatch && baseUrlMatch[1]) {
          const baseUrl = baseUrlMatch[1].replace(/\\u0026/g, '&');
          console.log('Found caption baseUrl directly from page source');
          
          // Fetch the captions XML
          const captionResponse = await axios.get(baseUrl);
          const xml = captionResponse.data;
          
          // Parse it
          if (xml && typeof xml === 'string' && xml.includes('<text')) {
            const textMatches = xml.match(/<text[^>]*>(.*?)<\/text>/g);
            if (textMatches && textMatches.length > 0) {
              // Extract and decode the text
              const textSegments = textMatches.map(match => {
                const textContent = match.replace(/<[^>]+>/g, '');
                return textContent
                  .replace(/&amp;/g, '&')
                  .replace(/&lt;/g, '<')
                  .replace(/&gt;/g, '>')
                  .replace(/&quot;/g, '"')
                  .replace(/&#39;/g, "'");
              }).filter(text => text.trim());
              
              if (textSegments.length > 0) {
                console.log(`Successfully extracted ${textSegments.length} caption segments via page source`);
                
                // Get language from caption track data if possible
                const langMatch = captionTrackData.match(/"languageCode":\s*"([^"]+)"/);
                const language = langMatch && langMatch[1] ? 
                  LANGUAGES_TO_TRY.find(l => l.code === langMatch[1])?.name || langMatch[1] : 
                  'Unknown';
                
                return {
                  text: textSegments.join(' '),
                  language: language
                };
              }
            }
          }
        }
      }
      
      console.log('No usable captions found in page source');
    } catch (pageSourceError) {
      console.error('Page source extraction failed:', pageSourceError);
    }
    
    // If we get here, all languages failed
    throw new Error('No subtitles found via youtube-captions-scraper in any language');
  } catch (error: any) {
    console.error('youtube-captions-scraper method failed:', error);
    throw error;
  }
}

export async function getVideoSubtitles(videoId: string): Promise<{ text: string; language: string }> {
  try {
    // 1. First try youtube-captions-scraper (the new default method)
    try {
      return await getSubtitlesViaCaptionScraper(videoId);
    } catch (captionScraperError) {
      console.log('youtube-captions-scraper failed, trying youtube-transcript...');
    }
    
    // 2. Try youtube-transcript as fallback
    try {
      const YTTranscriptAPI = await import('youtube-transcript');
      const { YoutubeTranscript } = YTTranscriptAPI;
      
      let transcriptItems = null;
      let languageFound = null;
      
      // First try English specifically
      try {
        transcriptItems = await YoutubeTranscript.fetchTranscript(videoId, { lang: 'en' });
        languageFound = 'English';
        console.log('Found English subtitles via youtube-transcript');
      } catch (err) {
        console.log('No English subtitles available via youtube-transcript, trying other languages...');
      }
      
      // If English fails, try other languages
      if (!transcriptItems) {
        for (const lang of LANGUAGES_TO_TRY) {
          if (lang.code === 'en') continue; // Skip English as we already tried it
          if (lang.code === 'auto') continue; // Skip auto as it's not supported in this format
          
          try {
            console.log(`Trying to fetch subtitles in ${lang.name} via youtube-transcript...`);
            transcriptItems = await YoutubeTranscript.fetchTranscript(videoId, {
              lang: lang.code
            });
            
            if (transcriptItems && transcriptItems.length > 0) {
              languageFound = lang.name;
              console.log(`Found subtitles in ${lang.name} via youtube-transcript`);
              break;
            }
          } catch (err) {
            console.log(`No subtitles found in ${lang.name} via youtube-transcript`);
          }
        }
      }
      
      // If no language-specific subtitles found, try without language preference
      if (!transcriptItems) {
        try {
          console.log('Trying to fetch any available subtitles via youtube-transcript...');
          transcriptItems = await YoutubeTranscript.fetchTranscript(videoId);
          languageFound = 'Auto-detected';
          console.log('Found subtitles with default language settings via youtube-transcript');
        } catch (err) {
          console.error('Error fetching any subtitles with youtube-transcript:', err);
          throw err; // Throw to trigger the next fallback method
        }
      }
      
      if (!transcriptItems || transcriptItems.length === 0) {
        throw new Error('No subtitles available via youtube-transcript');
      }
      
      // Combine all transcript segments
      const subtitles = transcriptItems
        .map(item => item.text)
        .join(' ')
        .replace(/\s+/g, ' '); // Clean up extra spaces
      
      console.log(`Successfully retrieved subtitles in ${languageFound} via youtube-transcript`);
      return {
        text: subtitles,
        language: languageFound || 'Unknown'
      };
    } catch (transcriptError) {
      console.log('YouTube transcript API failed, trying YouTube Data API v3...');
    }
    
    // 3. Try YouTube Data API method
    if (YOUTUBE_API_KEY) {
      try {
        return await getSubtitlesViaAPI(videoId);
      } catch (apiError) {
        console.error('YouTube Data API method also failed:', apiError);
        // Continue to next method
      }
    } else {
      console.log('No YouTube API key configured, skipping API method');
    }
    
    // 4. Fall back to direct timedtext API if API method fails or no API key
    return await getSubtitlesViaDirect(videoId);
  } catch (error) {
    // All methods failed
    console.error('Error fetching video subtitles, all methods failed:', error);
    
    // Create a minimal fallback response for the case when all subtitle methods fail
    // This will allow the summary generation to at least attempt with video metadata
    console.log('All subtitle methods failed, generating minimal text from video metadata');
    
    try {
      const videoInfo = await getVideoInfo(videoId);
      return {
        text: `Title: ${videoInfo.title || 'Unknown'}. Channel: ${videoInfo.channelName || 'Unknown'}. Subtitles unavailable for this video.`,
        language: 'None (Using Video Metadata)'
      };
    } catch (fallbackError) {
      throw new Error('Failed to get any usable content from the video for summarization');
    }
  }
}

export async function getFullVideoInfo(url: string): Promise<YouTubeVideoInfo> {
  const videoId = await extractYouTubeId(url);
  
  if (!videoId) {
    throw new Error('Invalid YouTube URL');
  }
  
  try {
    // Get video info and subtitles in parallel
    const [videoInfo, subtitleData] = await Promise.all([
      getVideoInfo(videoId),
      getVideoSubtitles(videoId)
    ]);
    
    // Calculate approximate duration if not available
    const estimatedDuration = !videoInfo.duration && subtitleData.text
      ? `~${Math.ceil(subtitleData.text.split(' ').length / 150)} minutes` // Rough approximation based on word count
      : (videoInfo.duration || 'Unknown');
    
    return {
      videoId,
      title: videoInfo.title || 'Unknown Title',
      url: videoInfo.url || url,
      duration: estimatedDuration,
      channelName: videoInfo.channelName || 'Unknown Channel',
      thumbnailUrl: videoInfo.thumbnailUrl || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      subtitles: subtitleData.text,
      subtitleLanguage: subtitleData.language
    };
  } catch (error) {
    console.error('Error getting full video info:', error);
    throw error;
  }
}
