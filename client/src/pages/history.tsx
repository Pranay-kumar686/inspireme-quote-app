import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, ArrowLeft, Download } from "lucide-react";
import { BackgroundContainer } from "@/components/background-container";
import { ShareModal } from "@/components/share-modal";
import { Button } from "@/components/ui/button";
import { type Quote, type UserPreferences } from "@shared/schema";
import { DEFAULT_USER_ID } from "@/lib/constants";

interface DailyQuoteHistory {
  date: string;
  quote: Quote;
}

export default function History() {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [quoteToShare, setQuoteToShare] = useState<Quote | null>(null);
  const [quoteHistory, setQuoteHistory] = useState<DailyQuoteHistory[]>([]);

  // Fetch user preferences for styling
  const { data: preferences } = useQuery<UserPreferences>({
    queryKey: ["/api/preferences", DEFAULT_USER_ID],
  });

  // Generate quote history for the last 7 days
  useEffect(() => {
    const generateHistory = async () => {
      const history: DailyQuoteHistory[] = [];
      const today = new Date();
      
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        
        try {
          // This would ideally call a specific API for historical quotes
          // For now, we'll generate quotes based on date like the daily quote logic
          const response = await fetch(`/api/quotes/daily`);
          if (response.ok) {
            const quote = await response.json();
            history.push({
              date: dateString,
              quote: quote
            });
          }
        } catch (error) {
          console.error('Failed to fetch historical quote:', error);
        }
      }
      
      setQuoteHistory(history);
    };

    generateHistory();
  }, []);

  const handleShare = (quote: Quote) => {
    setQuoteToShare(quote);
    setShareModalOpen(true);
  };

  const downloadQuoteAsImage = (quote: Quote, date: string) => {
    // Create a canvas to generate the quote image
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    // Set canvas size
    canvas.width = 800;
    canvas.height = 600;
    
    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add quote text
    ctx.fillStyle = 'white';
    ctx.font = 'bold 32px Inter, sans-serif';
    ctx.textAlign = 'center';
    
    // Word wrap for quote text
    const words = quote.text.split(' ');
    const lines = [];
    let currentLine = '';
    
    for (const word of words) {
      const testLine = currentLine + word + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > canvas.width - 80 && currentLine !== '') {
        lines.push(currentLine);
        currentLine = word + ' ';
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
    
    // Draw quote text
    const startY = canvas.height / 2 - (lines.length * 20);
    lines.forEach((line, i) => {
      ctx.fillText(`"${i === 0 ? '' : ''}${line}${i === lines.length - 1 ? '"' : ''}`, canvas.width / 2, startY + (i * 40));
    });
    
    // Add author
    ctx.font = '24px Inter, sans-serif';
    ctx.fillText(`— ${quote.author}`, canvas.width / 2, startY + (lines.length * 40) + 60);
    
    // Add date
    ctx.font = '16px Inter, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillText(new Date(date).toLocaleDateString(), canvas.width / 2, canvas.height - 40);
    
    // Download the image
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `quote-${date}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    });
  };

  return (
    <div className="relative min-h-screen">
      <BackgroundContainer overlayOpacity={parseInt(preferences?.overlayOpacity || "30")} />
      
      <div className="relative z-10 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center mb-8">
            <Button
              onClick={() => window.history.back()}
              variant="ghost"
              className="text-white hover:bg-white/10 mr-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center">
                <Calendar className="w-8 h-8 mr-3 text-indigo-400" />
                Quote History
              </h1>
              <p className="text-white/80 text-lg">Your journey of daily inspiration</p>
            </div>
          </div>

          {quoteHistory.length === 0 ? (
            <div className="text-center">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-12 border border-white/20">
                <Calendar className="w-16 h-16 text-white/40 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-white mb-4">Loading history...</h3>
                <p className="text-white/80">Fetching your daily quote journey.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {quoteHistory.map((entry, index) => (
                <div
                  key={entry.date}
                  className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4">
                    <div className="flex items-center mb-4 lg:mb-0">
                      <Calendar className="w-5 h-5 text-indigo-400 mr-2" />
                      <span className="text-white font-medium">
                        {index === 0 ? 'Today' : 
                         index === 1 ? 'Yesterday' : 
                         new Date(entry.date).toLocaleDateString('en-US', { 
                           weekday: 'long', 
                           month: 'short', 
                           day: 'numeric' 
                         })}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleShare(entry.quote)}
                        variant="ghost"
                        size="sm"
                        className="text-white/80 hover:text-white hover:bg-white/10"
                      >
                        Share
                      </Button>
                      <Button
                        onClick={() => downloadQuoteAsImage(entry.quote, entry.date)}
                        variant="ghost"
                        size="sm"
                        className="text-white/80 hover:text-white hover:bg-white/10"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Image
                      </Button>
                    </div>
                  </div>
                  
                  <blockquote className="mb-4">
                    <p className="text-white text-lg leading-relaxed mb-3">
                      "{entry.quote.text}"
                    </p>
                    <footer className="text-white/70">— {entry.quote.author}</footer>
                  </blockquote>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-indigo-300 bg-indigo-500/20 px-2 py-1 rounded">
                      {entry.quote.category.charAt(0).toUpperCase() + entry.quote.category.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        quote={quoteToShare}
      />
    </div>
  );
}