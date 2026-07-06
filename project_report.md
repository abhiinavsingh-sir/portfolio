# YouTube Video Summarizer with Gemini AI
## An Intelligent Content Extraction System with Interactive Visualization

### Index Page
- Title Page
- Abstract
- Table of Contents
- Architectural Design for the Proposed System
- Phase 1: ER Diagram, DFD, and Use Case Diagram
- Methodology / Algorithms / Techniques
- Expected Outcomes
- References
- Appendices (Code Samples)

### Abstract

This project implements an advanced web application that leverages Google's Gemini AI to automatically generate concise summaries from YouTube video content. The system extracts subtitles from YouTube videos in multiple languages, processes the textual data using natural language processing techniques, and presents interactive summaries with clickable key points in an immersive cyberpunk-themed user interface. The application features user authentication, history tracking, multilingual support, and PDF export capabilities. By addressing the challenge of efficient content consumption, this tool enables users to quickly extract essential information from long-form video content without watching entire videos.

### Architectural Design for the Proposed System

#### System Architecture Overview

The YouTube Video Summarizer with Gemini AI follows a modern client-server architecture with a clear separation of concerns between frontend and backend components:

1. **Client-Side Architecture**:
   - Single-page application built with React.js
   - Component-based UI with shadcn UI and TailwindCSS
   - State management with React hooks and TanStack Query
   - Routing with Wouter
   - Form handling with React Hook Form and Zod validation

2. **Server-Side Architecture**:
   - RESTful API endpoints using Express.js
   - Authentication with Passport.js (local strategy)
   - Database operations via Drizzle ORM
   - YouTube subtitle extraction with youtube-transcript
   - PDF generation with PDFKit
   - External API integration with Google Gemini API

3. **Database Architecture**:
   - PostgreSQL relational database 
   - Tables for user data, summaries, and sessions
   - Relationships between entities to maintain data integrity

4. **Integration Architecture**:
   - API-based integration with Google Gemini for AI summarization
   - Integration with YouTube's subtitle system
   - Client-server communication via RESTful HTTP endpoints

#### Deployment Architecture

The system can be deployed in multiple environments:

1. **Development Environment**:
   - Local deployment using Node.js and PostgreSQL
   - Hot reloading for rapid development iterations

2. **Production Environment**:
   - Cloud-based deployment
   - Containerization with Docker (optional)
   - Reverse proxy with Nginx/Apache
   - SSL/TLS encryption for secure connections

### Phase 1: ER Diagram, DFD, and Use Case Diagram

#### Entity-Relationship (ER) Diagram

```
+------------------+       +----------------------+
|      Users       |       |      Summaries       |
+------------------+       +----------------------+
| PK: id           |       | PK: id               |
| username         |       | FK: userId           |
| email            |       | videoId              |
| password         |       | videoTitle           |
| createdAt        |       | channelName          |
| updatedAt        |       | thumbnailUrl         |
+------------------+       | videoDuration        |
        |                  | subtitles            |
        |                  | subtitleLanguage     |
        |                  | summary              |
        |                  | createdAt            |
        +------------------+ updatedAt            |
                           +----------------------+
```

**Relationships**:
- One User can have Many Summaries (1:N)
- Each Summary belongs to exactly One User (N:1)

#### Data Flow Diagram (Level 0)

```
                  +---------------+
                  |               |
   YouTube URL    |               |    Summary
+---------------->+  Video        +--------------->
                  |  Summarizer   |
                  |  System       |
User Login/       |               |    User Data
Registration      |               |    & History
+---------------->+               +--------------->
                  |               |
                  +-------+-------+
                          |
                          v
                  +-------+-------+
                  |  External     |
                  |  Services     |
                  |  (YouTube,    |
                  |  Gemini AI)   |
                  +---------------+
```

#### Data Flow Diagram (Level 1)

```
                                                 +-------------+
                                                 |             |
                                           +---->+ Summary     |
                                           |     | Processing  |
                                           |     |             |
                      +---------------+    |     +------+------+
                      |               |    |            |
    YouTube URL       |               |    |            v
 +-------------------->  Subtitle     +----+    +------+------+
                      |  Extraction   |         |             |
                      |               |         | Generate    |
                      +-------+-------+         | Summary     |
                                                |             |
                                                +------+------+
                                                       |
                                                       v
         +----------------+                    +-------+-------+
         |                |                    |               |
         |  User          |                    | Store         |
         |  Authentication+-------------------->  Summary Data |
         |                |                    |               |
         +-------+--------+                    +---------------+
                 ^
                 |
                 |
      User Login/|
      Registration
```

#### Use Case Diagram

```
+----------------------------------------------------------+
|                   YouTube Video Summarizer               |
+----------------------------------------------------------+
|                                                          |
|  +-----------+                                           |
|  |           |                                           |
|  |  User     |                                           |
|  |           |                                           |
|  +-----+-----+                                           |
|        |                                                 |
|        | +-------------+   +---------------------------+ |
|        +->  Register   |   |                           | |
|        | +-------------+   |                           | |
|        |                   |                           | |
|        | +-------------+   |                           | |
|        +->  Login      |   |                           | |
|        | +-------------+   |                           | |
|        |                   |      YouTube API          | |
|        | +-------------+   |                           | |
|        +->  Submit     |   |                           | |
|        | |  Video URL  +---> Extract Subtitles         | |
|        | +-------------+   |                           | |
|        |                   |                           | |
|        | +-------------+   +---------------------------+ |
|        | |  View       |                                 |
|        +->  Summary    |    +-------------------------+  |
|        | +-------------+    |                         |  |
|        |                    |                         |  |
|        | +-------------+    |     Gemini AI API       |  |
|        +->  Export     |    |                         |  |
|        | |  to PDF     |    | Process Text & Generate |  |
|        | +-------------+    | Summary                 |  |
|        |                    |                         |  |
|        | +-------------+    +-------------------------+  |
|        +->  View       |                                 |
|          |  History    |                                 |
|          +-------------+                                 |
|                                                          |
+----------------------------------------------------------+
```

### Methodology / Algorithms / Techniques

#### 1. Subtitle Extraction and Processing

The application employs a sophisticated algorithm for extracting and processing YouTube video subtitles:

```
FUNCTION extractSubtitles(videoId):
    TRY:
        subtitles = attemptToFetchEnglishSubtitles(videoId)
        IF subtitles IS NOT NULL:
            RETURN {text: subtitles, language: "English"}
        ELSE:
            languages = ["Auto-generated", "Spanish", "French", "German", 
                         "Italian", "Portuguese", "Russian", "Japanese", 
                         "Korean", "Chinese (Simplified)", "Chinese (Traditional)", 
                         "Hindi"]
            
            FOR language IN languages:
                subtitles = attemptToFetchSubtitlesInLanguage(videoId, language)
                IF subtitles IS NOT NULL:
                    RETURN {text: subtitles, language: language}
            
            RETURN NULL
    CATCH:
        RETURN NULL
```

#### 2. Key Points Extraction Algorithm

For the interactive visualization, we employ a sophisticated key points extraction algorithm that:

1. Identifies bullet points in the summary (text starting with "- " or "* ")
2. If bullet points aren't found, extracts semantically important sentences by:
   - Analyzing sentence length (optimal is 30-150 characters)
   - Looking for key indicator words like "important", "key", "main", "critical"
   - Ensuring diversity of content in the extracted points

```
FUNCTION extractKeyPoints(text):
    IF text IS EMPTY:
        RETURN []
    
    points = []
    id = 1
    
    // First try to find bullet points
    lines = text.split('\n')
    bulletPointLines = lines.filter(line => line.trim().startsWith('- ') OR line.trim().startsWith('* '))
    
    IF bulletPointLines IS NOT EMPTY:
        FOREACH line IN bulletPointLines:
            pointText = line.trim().replace(/^[-*] /, '')
            IF pointText.length > 0:
                points.push({id: id++, text: pointText, highlight: false})
    ELSE:
        // Extract key sentences if no bullet points found
        sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 15)
        keywordIndicators = ['important', 'key', 'main', 'critical', 'essential', 'significant',
                            'highlight', 'focus', 'primary', 'central', 'core', 'fundamental']
        
        FOREACH sentence IN sentences:
            containsKeyword = ANY keyword IN keywordIndicators WHERE sentence.toLowerCase().includes(keyword)
            isGoodLength = sentence.length > 30 AND sentence.length < 150
            
            IF containsKeyword OR isGoodLength OR points.length < 4:
                IF NOT points.some(p => p.text === sentence):
                    points.push({id: id++, text: sentence, highlight: containsKeyword})
            
            IF points.length >= 6:
                BREAK
    
    RETURN points.slice(0, 6)  // Limit to 6 key points
```

#### 3. Natural Language Processing with Gemini AI

The application uses Google's Gemini API to process and summarize video content. The API request follows this pattern:

```
FUNCTION generateSummary(text):
    TRY:
        prompt = "Summarize the following transcript of a YouTube video. " +
                "Create a concise and informative summary that covers the main points " +
                "and key information. Format your summary with sections and bullet points " +
                "where appropriate. Make it easy to read and understand, focusing on the " +
                "most important content:\n\n" + text
        
        response = callGeminiAPI(
            model: "gemini-2.0-flash",
            prompt: prompt,
            temperature: 0.3,
            maxOutputTokens: 1024
        )
        
        RETURN {summary: response.text()}
    CATCH error:
        THROW error
```

#### 4. User Authentication System

The authentication system uses Passport.js with a secure local strategy:

1. **Password Hashing**: Scrypt with salt for secure password storage
2. **Session Management**: Express-session with PostgreSQL session store
3. **Authorization Flow**: JWT-based token system for API access

#### 5. Cyberpunk UI Implementation Techniques

The immersive interface is built using:

1. **3D Transformations**: CSS perspective, transform, and rotateX properties
2. **Animated Gradients**: CSS gradients with keyframe animations
3. **Holographic Effects**: Custom CSS for futuristic visual elements
4. **Reactive Components**: React state-based animations and transitions

### Expected Outcomes

The completion of this project is expected to deliver the following outcomes:

1. **Functional Web Application**: A fully operational web application capable of extracting and summarizing YouTube video content using AI technology.

2. **Time Efficiency**: Users will be able to save approximately 80-90% of the time required to consume video content by focusing on generated summaries.

3. **Accessibility Improvement**: Enhanced content accessibility for users with hearing impairments or those who cannot easily watch videos with audio.

4. **Multilingual Support**: The ability to extract and process subtitles in multiple languages, extending the utility to non-English content.

5. **Interactive Visualization**: Improved comprehension through interactive key points visualization that highlights critical information.

6. **User Engagement Metrics**:
   - Expected average user session time: 5-10 minutes
   - Expected user retention rate: 40-50%
   - Expected summary generation count per user: 15-20 per month

7. **Technical Performance Benchmarks**:
   - Summary generation time: < 10 seconds for videos up to 15 minutes
   - System availability: 99.5%
   - API response time: < 2 seconds for 95% of requests
   - User authentication process: < 1 second

8. **Knowledge Management**: Effective storage and retrieval of previously generated summaries, creating a personal knowledge base for users.

### References

1. Google. (2023). Gemini API Documentation. https://ai.google.dev/docs/gemini_api

2. Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, L., & Polosukhin, I. (2017). Attention Is All You Need. Neural Information Processing Systems. https://arxiv.org/abs/1706.03762

3. YouTube. (2023). YouTube Data API Reference. https://developers.google.com/youtube/v3/docs

4. Express.js. (2023). Express.js Documentation. https://expressjs.com/

5. React. (2023). React.js Documentation. https://reactjs.org/docs/getting-started.html

6. PostgreSQL Global Development Group. (2023). PostgreSQL Documentation. https://www.postgresql.org/docs/

7. Drizzle ORM. (2023). Drizzle ORM Documentation. https://orm.drizzle.team/docs/overview

8. Kumar, S., & Zualkernan, I. A. (2016). Text Summarization using Neural Networks and Rhetorical Structure Theory. International Journal of Advanced Computer Science and Applications, 7(6), 484-495.

9. Passport.js. (2023). Passport.js Documentation. https://www.passportjs.org/docs/

10. TailwindCSS. (2023). TailwindCSS Documentation. https://tailwindcss.com/docs

### Appendix: Sample Code Implementation

#### Frontend Component: InteractiveSummaryPoints.tsx

```typescript
// Key Points Component with Interactive Elements
function InteractiveSummaryPoints({ summary }: { summary: Summary }) {
  const [keyPoints, setKeyPoints] = useState<KeyPoint[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Extract key points from the summary text
  useEffect(() => {
    if (!summary || !summary.summary) {
      setIsLoading(false);
      return;
    }

    // Extract bullet points from the summary
    const points = extractKeyPoints(summary.summary);
    setKeyPoints(points);
    setIsLoading(false);
  }, [summary]);

  const handlePointClick = (pointId: number) => {
    setSelectedPoint(selectedPoint === pointId ? null : pointId);
  };

  // Component rendering logic
  // ...
}

// Function to extract key points from text
function extractKeyPoints(text: string): KeyPoint[] {
  if (!text) return [];
  
  const points: KeyPoint[] = [];
  let id = 1;
  
  // First look for bullet points
  const lines = text.split('\n');
  const bulletPointLines = lines.filter(line => {
    const trimmed = line.trim();
    return trimmed.startsWith('- ') || trimmed.startsWith('* ');
  });
  
  if (bulletPointLines.length > 0) {
    // Extract bullet points
    bulletPointLines.forEach(line => {
      const pointText = line.trim().replace(/^[-*] /, '');
      if (pointText.length > 0) {
        points.push({
          id: id++,
          text: pointText,
          highlight: false
        });
      }
    });
  }
  
  // If no bullet points found, extract key sentences
  // ...
  
  return points.slice(0, 6); // Limit to 6 key points
}
```

#### Backend Service: Gemini Integration (server/gemini.ts)

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Generate a summary of the provided text using Gemini AI
 */
export async function generateSummary(text: string): Promise<GeminiSummaryResponse> {
  try {
    // Initialize the API
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    // Prepare the prompt
    const prompt = `Summarize the following transcript of a YouTube video. 
    Create a concise and informative summary that covers the main points 
    and key information. Format your summary with sections and bullet points 
    where appropriate. Make it easy to read and understand, focusing on the 
    most important content:

    ${text}`;
    
    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();
    
    return { summary: responseText };
  } catch (error) {
    console.error("Error generating summary:", error);
    throw error;
  }
}
```

---

*This report has been prepared for the second review of the project implementation. The work detailed represents the current state of the YouTube Video Summarizer with Gemini AI application.*

*[Signature Page]*

*Student Name: _______________________*
*Date: _______________________*
*Supervisor's Signature: _______________________*