import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Image, Palette } from "lucide-react";
import { QuoteCard } from "@/components/quote-card";
import { ShareModal } from "@/components/share-modal";
import { BackgroundContainer } from "@/components/background-container";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { type Quote, type UserPreferences } from "@shared/schema";
import { DEFAULT_USER_ID } from "@/lib/constants";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [quoteToShare, setQuoteToShare] = useState<Quote | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch daily quote
  const { data: dailyQuote, isLoading: isLoadingQuote, refetch: refetchQuote } = useQuery<Quote>({
    queryKey: ["/api/quotes/daily"],
  });

  // Fetch user preferences
  const { data: preferences, isLoading: isLoadingPrefs } = useQuery<UserPreferences>({
    queryKey: ["/api/preferences", DEFAULT_USER_ID],
  });

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (updates: Partial<UserPreferences>) => {
      const response = await apiRequest("PATCH", `/api/preferences/${DEFAULT_USER_ID}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/preferences", DEFAULT_USER_ID] });
    },
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (quoteId: string) => {
      const response = await apiRequest("POST", `/api/preferences/${DEFAULT_USER_ID}/favorites/${quoteId}`);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/preferences", DEFAULT_USER_ID] });
      toast({
        title: data.isFavorite ? "Added to favorites!" : "Removed from favorites",
        description: data.isFavorite ? "Quote saved to your favorites." : "Quote removed from your favorites.",
      });
    },
  });

  const handleRefreshQuote = () => {
    refetchQuote();
    toast({
      title: "New quote loaded!",
      description: "Here's some fresh inspiration for you.",
    });
  };

  const handleToggleFavorite = (quoteId: string) => {
    if (!toggleFavoriteMutation.isPending) {
      toggleFavoriteMutation.mutate(quoteId);
    }
  };

  const handleShare = (quote: Quote) => {
    setQuoteToShare(quote);
    setShareModalOpen(true);
  };

  const handleFontSizeChange = (value: number[]) => {
    const newSize = value[0].toString();
    updatePreferencesMutation.mutate({ fontSize: newSize });
  };

  const handleOpacityChange = (value: number[]) => {
    const newOpacity = value[0].toString();
    updatePreferencesMutation.mutate({ overlayOpacity: newOpacity });
  };

  const changeBackground = () => {
    if ((window as any).changeBackgroundImage) {
      (window as any).changeBackgroundImage();
    }
  };

  const isQuoteFavorite = (quoteId: string) => {
    return preferences?.favoriteQuoteIds?.includes(quoteId) || false;
  };

  if (isLoadingQuote || isLoadingPrefs) {
    return (
      <div className="relative min-h-screen">
        <BackgroundContainer overlayOpacity={30} />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  if (!dailyQuote) {
    return (
      <div className="relative min-h-screen">
        <BackgroundContainer overlayOpacity={30} />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center text-white">
            <h2 className="text-2xl font-semibold mb-4">No quotes available</h2>
            <p className="text-white/80">Please check back later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <BackgroundContainer 
        overlayOpacity={parseInt(preferences?.overlayOpacity || "30")} 
        onBackgroundChange={() => {
          toast({
            title: "Background changed!",
            description: "Enjoy the new inspiring scenery.",
          });
        }}
      />

      {/* Main Quote Section */}
      <main className="relative z-10 flex items-center justify-center min-h-[calc(100vh-120px)] px-4">
        <div className="max-w-4xl mx-auto text-center">
          <QuoteCard
            quote={dailyQuote}
            isFavorite={isQuoteFavorite(dailyQuote.id)}
            onRefresh={handleRefreshQuote}
            onToggleFavorite={handleToggleFavorite}
            onShare={handleShare}
            fontSize={parseInt(preferences?.fontSize || "24")}
          />

          {/* Scroll Indicator */}
          <div className="mt-16 animate-bounce">
            <ChevronDown className="text-white/60 w-8 h-8 mx-auto" />
          </div>
        </div>
      </main>

      {/* Control Panel */}
      <section className="relative z-10 bg-gradient-to-t from-black/60 to-transparent py-16">
        <div className="max-w-7xl mx-auto px-4">
          {/* Settings Panel */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 lg:p-8 border border-white/20 animate-fade-in">
            <h3 className="text-xl font-semibold text-white mb-6 text-center lg:text-left">
              Customize Experience
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Font Size Control */}
              <div>
                <Label className="block text-white text-sm font-medium mb-3">
                  Font Size
                </Label>
                <div className="flex items-center space-x-4">
                  <span className="text-white/60 text-sm">A</span>
                  <Slider
                    value={[parseInt(preferences?.fontSize || "24")]}
                    onValueChange={handleFontSizeChange}
                    min={16}
                    max={32}
                    step={2}
                    className="flex-1"
                  />
                  <span className="text-white/60 text-lg">A</span>
                </div>
              </div>

              {/* Overlay Opacity Control */}
              <div>
                <Label className="block text-white text-sm font-medium mb-3">
                  Background Overlay
                </Label>
                <div className="flex items-center space-x-4">
                  <Palette className="text-white/60 w-4 h-4" />
                  <Slider
                    value={[parseInt(preferences?.overlayOpacity || "30")]}
                    onValueChange={handleOpacityChange}
                    min={0}
                    max={80}
                    step={5}
                    className="flex-1"
                  />
                  <span className="text-white/60 text-sm">
                    {preferences?.overlayOpacity || "30"}%
                  </span>
                </div>
              </div>
            </div>

            {/* Background Change Button */}
            <div className="mt-6 text-center lg:text-left">
              <Button
                onClick={changeBackground}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                <Image className="w-4 h-4 mr-2" />
                Change Background
              </Button>
            </div>
          </div>
        </div>
      </section>

      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        quote={quoteToShare}
      />
    </div>
  );
}
