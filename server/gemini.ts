import { GoogleGenerativeAI } from '@google/generative-ai';
import { GeminiSummaryResponse } from '@shared/schema';
import axios from 'axios';

// Initialize Gemini API with API key
const API_KEY = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(API_KEY);

// Model configurations
const GEMINI_MODEL_NAME = "gemini-2.0-flash";
const GEMINI_MODEL_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash";

/**
 * Generate a summary of the provided text using Gemini AI
 */
export async function generateSummary(text: string): Promise<GeminiSummaryResponse> {
  if (!API_KEY) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  try {
    // For longer texts, we may need to trim it to fit the context window
    const MAX_INPUT_LENGTH = 30000;
    const trimmedText = text.length > MAX_INPUT_LENGTH 
      ? text.substring(0, MAX_INPUT_LENGTH) 
      : text;

    console.log(`Generating summary using model: ${GEMINI_MODEL_NAME}`);

    // Get the generative model with the new model name
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL_NAME });

    // Construct the prompt
    const prompt = `
I need you to create a comprehensive and detailed summary of the following YouTube video transcript:

${trimmedText}

Please provide a structured summary that includes:

# OVERVIEW
- Create a concise but informative overview of the video's main topic (2-3 sentences)
- Mention the speaker/creator and their expertise if evident

# KEY POINTS
- Extract and elaborate on 6-8 major points discussed in the video
- Include specific examples, data, or case studies mentioned
- Preserve technical terminology and important concepts
- For each key point, add 1-2 sentences of context or explanation

# DETAILED INSIGHTS
- Identify any methodologies, frameworks, or systems explained
- Note any controversies, debates, or alternative viewpoints presented
- Capture nuanced arguments or complex ideas with proper context
- Include any step-by-step processes or instructions if present

# CONCLUSIONS
- Summarize the main takeaways and conclusions
- Note any calls to action or recommendations made
- Include any future implications discussed

Format the summary in a structured, easy-to-read format with clear section headings. 
Use bullet points for clarity but provide sufficient detail in each point.
Aim for a comprehensive yet concise summary that someone could read instead of watching the full video.
`;

    // Generate the summary using the SDK
    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const responseText = response.text();

      console.log("Summary generated successfully using GoogleGenerativeAI SDK");
      return { 
        summary: responseText 
      };
    } catch (sdkError) {
      console.log("SDK approach failed, trying direct API call:", sdkError);
      
      // If SDK fails, try direct API call
      const apiUrl = `${GEMINI_MODEL_URL}:generateContent?key=${API_KEY}`;
      
      const response = await axios.post(apiUrl, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      });
      
      if (response.data && 
          response.data.candidates && 
          response.data.candidates.length > 0 && 
          response.data.candidates[0].content && 
          response.data.candidates[0].content.parts && 
          response.data.candidates[0].content.parts.length > 0) {
        
        const summaryText = response.data.candidates[0].content.parts[0].text;
        console.log("Summary generated successfully using direct API call");
        
        return {
          summary: summaryText
        };
      } else {
        throw new Error("Invalid response format from Gemini API");
      }
    }
  } catch (error) {
    console.error('Error generating summary with Gemini:', error);
    throw new Error('Failed to generate summary from the transcript');
  }
}
