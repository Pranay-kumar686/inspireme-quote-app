import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Heart, Search, Trash2 } from "lucide-react";
import { BackgroundContainer } from "@/components/background-container";
import { ShareModal } from "@/components/share-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { type Quote, type UserPreferences } from "@shared/schema";
import { DEFAULT_USER_ID } from "@/lib/constants";
import { apiRequest } from "@/lib/queryClient";

export default function Favorites() {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [quoteToShare, setQuoteToShare] = useState<Quote | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch favorite quotes
  const { data: favoriteQuotes = [], isLoading } = useQuery<Quote[]>({
    queryKey: ["/api/preferences", DEFAULT_USER_ID, "favorites"],
  });

  // Fetch user preferences
  const { data: preferences } = useQuery<UserPreferences>({
    queryKey: ["/api/preferences", DEFAULT_USER_ID],
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (quoteId: string) => {
      const response = await apiRequest("POST", `/api/preferences/${DEFAULT_USER_ID}/favorites/${quoteId}`);
      return response.json();
    },
    onSuccess: (data, quoteId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/preferences", DEFAULT_USER_ID] });
      queryClient.invalidateQueries({ queryKey: ["/api/preferences", DEFAULT_USER_ID, "favorites"] });
      
      if (!data.isFavorite) {
        toast({
          title: "Removed from favorites",
          description: "Quote removed from your favorites.",
        });
      }
    },
  });

  const handleToggleFavorite = (quoteId: string) => {
    if (!toggleFavoriteMutation.isPending) {
      toggleFavoriteMutation.mutate(quoteId);
    }
  };

  const handleShare = (quote: Quote) => {
    setQuoteToShare(quote);
    setShareModalOpen(true);
  };

  // Filter quotes based on search
  const filteredQuotes = favoriteQuotes.filter(quote =>
    quote.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    quote.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    quote.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="relative min-h-screen">
        <BackgroundContainer overlayOpacity={30} />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <BackgroundContainer overlayOpacity={parseInt(preferences?.overlayOpacity || "30")} />
      
      <div className="relative z-10 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4 flex items-center justify-center">
              <Heart className="w-8 h-8 mr-3 text-red-400" />
              Your Favorite Quotes
            </h1>
            <p className="text-white/80 text-lg">Your personal collection of inspiration</p>
          </div>

          {favoriteQuotes.length > 0 && (
            <div className="max-w-md mx-auto mb-8">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search your favorites..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 bg-white/20 backdrop-blur-sm border-white/30 text-white placeholder-white/60 focus:border-indigo-400 focus:ring-indigo-400/50"
                />
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-4 h-4" />
              </div>
            </div>
          )}

          {favoriteQuotes.length === 0 ? (
            <div className="text-center">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-12 border border-white/20 max-w-md mx-auto">
                <Heart className="w-16 h-16 text-white/40 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-white mb-4">No favorites yet</h3>
                <p className="text-white/80 mb-6">
                  Start building your collection by favoriting quotes that inspire you.
                </p>
                <Button
                  onClick={() => window.history.back()}
                  className="bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white"
                >
                  Browse Quotes
                </Button>
              </div>
            </div>
          ) : filteredQuotes.length === 0 ? (
            <div className="text-center">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 max-w-md mx-auto">
                <Search className="w-12 h-12 text-white/40 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No matches found</h3>
                <p className="text-white/80">Try adjusting your search terms.</p>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredQuotes.map((quote) => (
                  <div
                    key={quote.id}
                    className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
                  >
                    <blockquote className="mb-4">
                      <p className="text-white text-lg leading-relaxed mb-3">
                        "{quote.text}"
                      </p>
                      <footer className="text-white/60">— {quote.author}</footer>
                    </blockquote>
                    
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs text-indigo-300 bg-indigo-500/20 px-2 py-1 rounded">
                        {quote.category.charAt(0).toUpperCase() + quote.category.slice(1)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <Button
                        onClick={() => handleShare(quote)}
                        variant="ghost"
                        size="sm"
                        className="text-white/80 hover:text-white hover:bg-white/10"
                      >
                        Share
                      </Button>
                      <Button
                        onClick={() => handleToggleFavorite(quote.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300 hover:bg-white/10"
                        disabled={toggleFavoriteMutation.isPending}
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {favoriteQuotes.length > filteredQuotes.length && (
                <div className="text-center mt-8">
                  <p className="text-white/80">
                    Showing {filteredQuotes.length} of {favoriteQuotes.length} favorites
                  </p>
                </div>
              )}
            </>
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
