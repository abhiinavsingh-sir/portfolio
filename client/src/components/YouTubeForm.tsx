import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Summary } from "@shared/schema";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const youtubeUrlSchema = z.object({
  youtubeUrl: z.string()
    .url("Please enter a valid URL")
    .refine(
      (url) => url.includes("youtube.com") || url.includes("youtu.be"),
      "Must be a valid YouTube URL"
    ),
});

type YouTubeFormProps = {
  onSummaryCreated: (summary: Summary) => void;
};

export function YouTubeForm({ onSummaryCreated }: YouTubeFormProps) {
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof youtubeUrlSchema>>({
    resolver: zodResolver(youtubeUrlSchema),
    defaultValues: {
      youtubeUrl: "",
    },
  });

  const summarizeMutation = useMutation({
    mutationFn: async (url: string) => {
      const res = await apiRequest("POST", "/api/summarize", { youtubeUrl: url });
      return await res.json() as Summary;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/summaries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/usage"] });
      onSummaryCreated(data);
      form.reset();
      
      // Add a small delay before scrolling to the summary for better UX
      setTimeout(() => {
        // Scroll to the summary result element
        const summaryElement = document.getElementById("summary-result");
        if (summaryElement) {
          summaryElement.scrollIntoView({ 
            behavior: "smooth", 
            block: "start"
          });
        }
      }, 300);
      
      toast({
        title: "Summary created",
        description: "Your video has been successfully summarized!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Summarization failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: z.infer<typeof youtubeUrlSchema>) => {
    // Apply scan animation to the form
    const formElement = document.getElementById("youtube-summary-form");
    formElement?.classList.add("animate-scan");
    
    // Remove the animation class after it completes
    setTimeout(() => {
      formElement?.classList.remove("animate-scan");
    }, 2000);
    
    summarizeMutation.mutate(values.youtubeUrl);
  };

  return (
    <div className="cyber-panel max-w-3xl mx-auto mb-8 p-0 overflow-hidden relative">
      {/* Holographic decoration elements */}
      <div className="cyber-hologram absolute top-5 right-5 opacity-30"></div>
      <div className="cyber-hologram absolute bottom-10 left-6 opacity-20 scale-75"></div>
      
      {/* Header */}
      <div className="bg-dark-surface p-3 flex items-center border-b border-cyan-900/30 relative">
        <div className="mr-3 font-mono text-xs px-2 py-1 bg-cyan-900/20 text-cyan-400 rounded transform skew-x-6">
          <i className="ri-youtube-line mr-1"></i> EXTRACT
        </div>
        <h3 className="text-lg font-bold font-heading text-cyan-400 mr-auto">YouTube Video Summarizer</h3>
        <div className="font-mono text-xs text-cyan-400/70 flex items-center">
          <i className="ri-ai-generate mr-1"></i> Gemini AI
          <div className="ml-2 w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
        </div>
      </div>
      
      <Form {...form}>
        <form id="youtube-summary-form" onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-6">
          <FormField
            control={form.control}
            name="youtubeUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center text-sm font-medium text-cyan-400 mb-2 font-mono">
                  <i className="ri-link-m mr-2"></i> VIDEO URL
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="ri-youtube-line text-cyan-500/50"></i>
                    </div>
                    <Input 
                      placeholder="https://www.youtube.com/watch?v=..." 
                      className="block w-full pl-10 pr-4 py-3 bg-dark-lighter text-cyan-300 border border-cyan-900/30 rounded-sm focus:ring-cyan-500/30 focus:border-cyan-500/50 font-mono text-sm"
                      {...field}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <div className="h-1 w-6 bg-cyan-900/30 rounded-full overflow-hidden">
                        <div className="h-full w-1/2 bg-cyan-500/50 rounded-full animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </FormControl>
                <FormMessage className="text-pink-400" />
                <p className="mt-2 text-xs text-cyan-400/50 font-mono">
                  AUTO-DETECT LANGUAGE: ENGLISH, SPANISH, FRENCH, GERMAN, HINDI, JAPANESE...
                </p>
              </FormItem>
            )}
          />
          
          <div className="cyber-line"></div>
          
          <div className="bg-cyan-900/10 border border-cyan-900/30 p-4 rounded-sm transform perspective-700 hover:rotate-x-1 transition-transform duration-300">
            <div className="flex items-start">
              <div className="flex-shrink-0 mt-1 mr-3">
                <div className="w-8 h-8 rounded-sm bg-purple-900/20 border border-purple-400/30 flex items-center justify-center">
                  <i className="ri-translate-2 text-purple-400"></i>
                </div>
              </div>
              <div>
                <h4 className="text-purple-400 font-mono text-sm font-bold">MULTI-LANGUAGE SUPPORT</h4>
                <p className="text-sm text-gray-300 mt-1">
                  If English subtitles aren't available, our system will automatically try other languages to ensure you get the summary.
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {['EN', 'ES', 'FR', 'DE', 'IT', 'PT', 'HI', 'JA', 'KO', 'ZH'].map(lang => (
                    <span key={lang} className="inline-block px-1.5 py-0.5 bg-purple-900/20 text-purple-400/70 text-xs font-mono border border-purple-900/30">
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center pt-2">
            <button 
              type="submit" 
              disabled={summarizeMutation.isPending}
              className={`aceternity-button px-8 py-3 text-sm font-mono rounded-sm aceternity-glow ${summarizeMutation.isPending ? 'opacity-80' : ''}`}
            >
              {summarizeMutation.isPending ? (
                <div className="flex items-center justify-center">
                  <div className="flex space-x-2 items-center">
                    <span className="font-bold tracking-wider">PROCESSING</span>
                    <div className="w-5 h-5 relative">
                      <div className="absolute inset-0 rounded-full border-2 border-t-transparent border-r-transparent border-b-cyan-400 border-l-cyan-400 animate-spin"></div>
                      <div className="absolute inset-1 rounded-full border-2 border-t-transparent border-r-purple-400 border-b-transparent border-l-transparent animate-spin animation-delay-150"></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center font-bold tracking-wider">
                  <span>SUMMARIZE VIDEO</span>
                  <i className="ri-rocket-line ml-2 transition-transform group-hover:translate-x-1"></i>
                </div>
              )}
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
}
