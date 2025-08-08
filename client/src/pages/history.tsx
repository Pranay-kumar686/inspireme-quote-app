import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, ArrowLeft, Download } from "lucide-react";
import { BackgroundContainer } from "@/components/background-container";
import { ShareModal } from "@/components/share-modal";
import { Button } from "@/components/ui/button";
import { type Quote, type UserPreferences } from "@shared/schema";
import { DEFAULT_USER_ID } from "@/lib/constants";

export default function History() {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [quoteToShare, setQuoteToShare] = useState<Quote | null>(null);

  // Fetch user preferences for styling
  const { data: preferences } = useQuery<UserPreferences>({
    queryKey: ["/api/preferences", DEFAULT_USER_ID],
  });

  // Fetch actual viewed quotes history
  const { data: viewedQuotes = [], isLoading } = useQuery<Quote[]>({
    queryKey: ["/api/preferences", DEFAULT_USER_ID, "history"],
  });

  const handleShare = (quote: Quote) => {
    setQuoteToShare(quote);
    setShareModalOpen(true);
  };

  const downloadQuoteAsImage = (quote: Quote) => {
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
    
    // Add branding
    ctx.font = '16px Inter, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillText('InspireMe', canvas.width / 2, canvas.height - 40);
    
    // Download the image
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inspire-me-quote.png`;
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
                <Clock className="w-8 h-8 mr-3 text-indigo-400" />
                Quote History
              </h1>
              <p className="text-white/80 text-lg">Your personal inspiration journey</p>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-12 border border-white/20">
                <Clock className="w-16 h-16 text-white/40 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-white mb-4">Loading history...</h3>
                <p className="text-white/80">Fetching your quote journey.</p>
              </div>
            </div>
          ) : viewedQuotes.length === 0 ? (
            <div className="text-center">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-12 border border-white/20">
                <Clock className="w-16 h-16 text-white/40 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-white mb-4">No history yet</h3>
                <p className="text-white/80 mb-6">
                  Start exploring quotes to build your personal inspiration journey.
                </p>
                <Button
                  onClick={() => window.history.back()}
                  className="bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white"
                >
                  Explore Quotes
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {viewedQuotes.map((quote, index) => (
                <div
                  key={`${quote.id}-${index}`}
                  className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4">
                    <div className="flex items-center mb-4 lg:mb-0">
                      <Clock className="w-5 h-5 text-indigo-400 mr-2" />
                      <span className="text-white font-medium">
                        {index === 0 ? 'Most Recent' : 
                         index === 1 ? 'Recently Viewed' : 
                         `Viewed ${index + 1} ago`}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleShare(quote)}
                        variant="ghost"
                        size="sm"
                        className="text-white/80 hover:text-white hover:bg-white/10"
                      >
                        Share
                      </Button>
                      <Button
                        onClick={() => downloadQuoteAsImage(quote)}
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
                      "{quote.text}"
                    </p>
                    <footer className="text-white/70">— {quote.author}</footer>
                  </blockquote>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-indigo-300 bg-indigo-500/20 px-2 py-1 rounded">
                      {quote.category.charAt(0).toUpperCase() + quote.category.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
              
              <div className="text-center mt-8">
                <p className="text-white/80">
                  Showing your last {viewedQuotes.length} viewed quotes
                </p>
              </div>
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