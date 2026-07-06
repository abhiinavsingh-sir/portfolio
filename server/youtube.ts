import axios from 'axios';
import { YouTubeVideoInfo } from '@shared/schema';

// YouTube regex for extracting video ID
const YOUTUBE_REGEX = /^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/|shorts\/)|(?:(?:watch)?\?v(?:i)?=|\&v(?:i)?=))([^#\&\?]*).*/;

export async function extractYouTubeId(url: string): Promise<string | null> {
  const match = url.match(YOUTUBE_REGEX);
  return match && match[1] ? match[1] : null;
}

export async function getVideoInfo(videoId: string): Promise<Partial<YouTubeVideoInfo>> {
  try {
    // Fetch video metadata using oEmbed API
    const oembedResponse = await axios.get(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
    
    return {
      videoId,
      title: oembedResponse.data.title,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      channelName: oembedResponse.data.author_name,
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    };
  } catch (error) {
    console.error('Error fetching video info:', error);
    throw new Error('Failed to get video information');
  }
}

export async function getVideoSubtitles(videoId: string): Promise<{ text: string; language: string }> {
  try {
    // Using youtube-transcript NPM package 
    const YTTranscriptAPI = await import('youtube-transcript');
    const { YoutubeTranscript } = YTTranscriptAPI;
    
    // Languages to try in order of preference
    const languagesToTry = [
      { language: 'en', name: 'English' },
      { language: 'auto', name: 'Auto-generated' },
      { language: 'es', name: 'Spanish' },
      { language: 'fr', name: 'French' },
      { language: 'de', name: 'German' },
      { language: 'it', name: 'Italian' },
      { language: 'pt', name: 'Portuguese' },
      { language: 'ru', name: 'Russian' },
      { language: 'ja', name: 'Japanese' },
      { language: 'ko', name: 'Korean' },
      { language: 'zh-Hans', name: 'Chinese (Simplified)' },
      { language: 'zh-Hant', name: 'Chinese (Traditional)' },
      { language: 'hi', name: 'Hindi' },
      { language: 'ar', name: 'Arabic' }
    ];
    
    let transcriptItems = null;
    let languageFound = null;
    
    // First try English specifically
    try {
      transcriptItems = await YoutubeTranscript.fetchTranscript(videoId, { lang: 'en' });
      languageFound = 'English';
      console.log('Found English subtitles');
    } catch (err) {
      console.log('No English subtitles available, trying other languages...');
    }
    
    // If English fails, try other languages
    if (!transcriptItems) {
      for (const lang of languagesToTry) {
        if (lang.language === 'en') continue; // Skip English as we already tried it
        
        try {
          console.log(`Trying to fetch subtitles in ${lang.name}...`);
          transcriptItems = await YoutubeTranscript.fetchTranscript(videoId, {
            lang: lang.language
          });
          
          if (transcriptItems && transcriptItems.length > 0) {
            languageFound = lang.name;
            console.log(`Found subtitles in ${lang.name}`);
            break;
          }
        } catch (err) {
          console.log(`No subtitles found in ${lang.name}`);
        }
      }
    }
    
    // If no language-specific subtitles found, try without language preference
    if (!transcriptItems) {
      try {
        console.log('Trying to fetch any available subtitles...');
        transcriptItems = await YoutubeTranscript.fetchTranscript(videoId);
        languageFound = 'Auto-detected';
        console.log('Found subtitles with default language settings');
      } catch (err) {
        console.error('Error fetching any subtitles:', err);
      }
    }
    
    if (!transcriptItems || transcriptItems.length === 0) {
      throw new Error('No subtitles available in any supported language');
    }
    
    // Combine all transcript segments
    const subtitles = transcriptItems
      .map(item => item.text)
      .join(' ')
      .replace(/\s+/g, ' '); // Clean up extra spaces
    
    console.log(`Successfully retrieved subtitles in ${languageFound}`);
    return {
      text: subtitles,
      language: languageFound || 'Unknown'
    };
  } catch (error) {
    console.error('Error fetching video subtitles:', error);
    throw new Error('Failed to get video subtitles. The video might not have captions available in any language.');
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
    
    return {
      videoId,
      title: videoInfo.title || 'Unknown Title',
      url: videoInfo.url || url,
      duration: videoInfo.duration || 'Unknown',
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
