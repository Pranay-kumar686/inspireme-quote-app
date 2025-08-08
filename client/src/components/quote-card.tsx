import React from "react";
import { Heart, RefreshCw, Share2, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type Quote } from "@shared/schema";

interface QuoteCardProps {
  quote: Quote;
  isFavorite?: boolean;
  onRefresh?: () => void;
  onToggleFavorite?: (quoteId: string) => void;
  onShare?: (quote: Quote) => void;
  fontSize?: number;
  className?: string;
  showRefreshButton?: boolean;
}

export function QuoteCard({
  quote,
  isFavorite = false,
  onRefresh,
  onToggleFavorite,
  onShare,
  fontSize = 24,
  className = "",
  showRefreshButton = true,
}: QuoteCardProps) {
  return (
    <div className={`backdrop-blur-md bg-white/10 rounded-3xl p-8 lg:p-12 border border-white/20 shadow-2xl animate-fade-in ${className}`}>
      {/* Quote Text */}
      <blockquote className="mb-8">
        <p 
          className="text-2xl lg:text-4xl font-light leading-relaxed text-white mb-6 transition-all duration-300"
          style={{ fontSize: `${fontSize}px` }}
        >
          "{quote.text}"
        </p>
        <footer className="text-lg lg:text-xl text-white/80 font-medium">
          — <cite>{quote.author}</cite>
        </footer>
      </blockquote>

      {/* Quote Category Badge */}
      <div className="flex justify-center mb-8">
        <span className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-500/30 text-indigo-200 text-sm font-medium border border-indigo-400/30">
          <Tag className="w-3 h-3 mr-2" />
          {quote.category.charAt(0).toUpperCase() + quote.category.slice(1)}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
        {showRefreshButton && onRefresh && (
          <Button
            onClick={onRefresh}
            className="group flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <RefreshCw className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-300" />
            New Quote
          </Button>
        )}

        {onToggleFavorite && (
          <Button
            onClick={() => onToggleFavorite(quote.id)}
            variant="ghost"
            className="group flex items-center px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 backdrop-blur-sm border border-white/30"
          >
            <Heart 
              className={`w-4 h-4 mr-2 transition-all duration-200 ${
                isFavorite 
                  ? "fill-red-400 text-red-400" 
                  : "group-hover:fill-red-400 group-hover:text-red-400"
              }`} 
            />
            {isFavorite ? "Favorited" : "Favorite"}
          </Button>
        )}

        {onShare && (
          <Button
            onClick={() => onShare(quote)}
            variant="ghost"
            className="group flex items-center px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 backdrop-blur-sm border border-white/30"
          >
            <Share2 className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform duration-200" />
            Share
          </Button>
        )}
      </div>
    </div>
  );
}
