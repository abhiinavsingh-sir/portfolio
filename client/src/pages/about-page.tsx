import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { useMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  const { isMobile, toggleSidebar } = useMobile();

  return (
    <div className="min-h-screen flex bg-dark">
      <Sidebar isMobile={isMobile} toggleSidebar={toggleSidebar} />
      
      <div className="flex-1 lg:ml-[250px]">
        <Navbar toggleSidebar={toggleSidebar} />
        
        <div className="container mx-auto px-4 py-6">
          <div className="mb-8 text-center">
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4">
              <span className="text-primary">About</span>
              <span className="text-white"> Video</span>
              <span className="text-secondary">Summarizer</span>
            </h1>
            <p className="mt-2 text-gray-300 max-w-2xl mx-auto">
              An AI-powered YouTube video summarization tool that saves you time and extracts key insights.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="cyberpunk-border rounded-lg bg-dark-surface p-6">
              <h2 className="text-2xl font-heading font-bold text-white mb-4">How It Works</h2>
              
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-primary text-black text-sm font-bold mr-3 mt-0.5">1</div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Input YouTube URL</h3>
                    <p className="text-gray-300">Paste any YouTube video link in the input field</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-primary text-black text-sm font-bold mr-3 mt-0.5">2</div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Extract Subtitles</h3>
                    <p className="text-gray-300">Our backend automatically extracts video subtitles</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-primary text-black text-sm font-bold mr-3 mt-0.5">3</div>
                  <div>
                    <h3 className="text-lg font-bold text-white">AI Processing</h3>
                    <p className="text-gray-300">Google's Gemini API processes the content to generate a concise summary</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-primary text-black text-sm font-bold mr-3 mt-0.5">4</div>
                  <div>
                    <h3 className="text-lg font-bold text-white">View Results</h3>
                    <p className="text-gray-300">Get a structured summary with key points and takeaways</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="cyberpunk-border rounded-lg bg-dark-surface p-6">
              <h2 className="text-2xl font-heading font-bold text-white mb-4">Features</h2>
              
              <ul className="space-y-3">
                <li className="flex items-start">
                  <i className="ri-check-line text-primary text-xl mr-2"></i>
                  <span className="text-gray-300">Extract and summarize YouTube video content</span>
                </li>
                <li className="flex items-start">
                  <i className="ri-check-line text-primary text-xl mr-2"></i>
                  <span className="text-gray-300">State-of-the-art AI summarization with Gemini</span>
                </li>
                <li className="flex items-start">
                  <i className="ri-check-line text-primary text-xl mr-2"></i>
                  <span className="text-gray-300">Save and access your summary history</span>
                </li>
                <li className="flex items-start">
                  <i className="ri-check-line text-primary text-xl mr-2"></i>
                  <span className="text-gray-300">Export summaries as PDF reports</span>
                </li>
                <li className="flex items-start">
                  <i className="ri-check-line text-primary text-xl mr-2"></i>
                  <span className="text-gray-300">Secure user accounts and password protection</span>
                </li>
                <li className="flex items-start">
                  <i className="ri-check-line text-primary text-xl mr-2"></i>
                  <span className="text-gray-300">5 daily summaries included in free plan</span>
                </li>
                <li className="flex items-start">
                  <i className="ri-check-line text-primary text-xl mr-2"></i>
                  <span className="text-gray-300">Cyberpunk-themed UI for an immersive experience</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="max-w-4xl mx-auto mt-8 pb-8">
            <div className="cyberpunk-border rounded-lg bg-dark-surface p-6 mb-8">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center text-black text-3xl mb-4">
                  <i className="ri-user-3-line"></i>
                </div>
                <h2 className="text-2xl font-heading font-bold text-white mb-1">Developed by</h2>
                <h3 className="text-3xl font-heading font-bold text-primary mb-3">Pawan Singh</h3>
                <p className="text-gray-300 max-w-md mx-auto mb-4">
                  Full-stack developer specializing in AI-powered web applications and innovative user experiences.
                </p>
                <div className="flex space-x-4 mt-2">
                  <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-black">
                    <i className="ri-github-fill mr-2"></i> GitHub
                  </Button>
                  <Button variant="outline" className="border-secondary text-secondary hover:bg-secondary hover:text-black">
                    <i className="ri-linkedin-fill mr-2"></i> LinkedIn
                  </Button>
                </div>
              </div>
            </div>
            
            <h2 className="text-2xl font-heading font-bold text-white mb-6 text-center">Technology Stack</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Frontend */}
              <div className="cyberpunk-border rounded-lg bg-dark-surface p-6">
                <h3 className="text-xl font-heading font-bold text-primary mb-4 flex items-center">
                  <i className="ri-layout-2-line mr-2"></i> Frontend
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-primary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">React</span>
                      <p className="text-sm text-gray-400">UI library</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-primary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">TypeScript</span>
                      <p className="text-sm text-gray-400">Type-safe JavaScript</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-primary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">TailwindCSS</span>
                      <p className="text-sm text-gray-400">Utility-first CSS</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-primary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">shadcn/ui</span>
                      <p className="text-sm text-gray-400">Component library</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-primary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">TanStack Query</span>
                      <p className="text-sm text-gray-400">Data management</p>
                    </div>
                  </li>
                </ul>
              </div>
              
              {/* Backend */}
              <div className="cyberpunk-border rounded-lg bg-dark-surface p-6">
                <h3 className="text-xl font-heading font-bold text-secondary mb-4 flex items-center">
                  <i className="ri-server-line mr-2"></i> Backend
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-secondary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">Node.js</span>
                      <p className="text-sm text-gray-400">JavaScript runtime</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-secondary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">Express</span>
                      <p className="text-sm text-gray-400">Web framework</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-secondary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">PostgreSQL</span>
                      <p className="text-sm text-gray-400">Database</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-secondary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">Drizzle ORM</span>
                      <p className="text-sm text-gray-400">TypeScript ORM</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-secondary text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">Passport.js</span>
                      <p className="text-sm text-gray-400">Authentication</p>
                    </div>
                  </li>
                </ul>
              </div>
              
              {/* APIs & Services */}
              <div className="cyberpunk-border rounded-lg bg-dark-surface p-6">
                <h3 className="text-xl font-heading font-bold text-accent mb-4 flex items-center">
                  <i className="ri-cloud-line mr-2"></i> APIs & Services
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-accent text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">Gemini AI</span>
                      <p className="text-sm text-gray-400">Google's generative AI</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-accent text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">YouTube Transcripts</span>
                      <p className="text-sm text-gray-400">Video subtitle extraction</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-accent text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">PDFKit</span>
                      <p className="text-sm text-gray-400">PDF generation</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-accent text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">Multi-language Support</span>
                      <p className="text-sm text-gray-400">Subtitle fallback system</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <i className="ri-checkbox-circle-line text-accent text-lg mr-2 mt-0.5"></i>
                    <div>
                      <span className="font-medium text-white">Neon Serverless</span>
                      <p className="text-sm text-gray-400">PostgreSQL database</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
