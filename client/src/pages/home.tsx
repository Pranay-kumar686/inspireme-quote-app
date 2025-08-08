import React, { useState, useEffect, useCallback, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Image, Palette, Moon, Sun, Plus, History } from "lucide-react";
import { QuoteCard } from "@/components/quote-card";
import { ShareModal } from "@/components/share-modal";
import { CustomQuoteModal } from "@/components/custom-quote-modal";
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
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showCustomQuoteModal, setShowCustomQuoteModal] = useState(false);
  const [localFontSize, setLocalFontSize] = useState(24);
  const [localOpacity, setLocalOpacity] = useState(30);
  const fontSizeTimeout = useRef<NodeJS.Timeout | null>(null);
  const opacityTimeout = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch daily quote
  const { data: dailyQuote, isLoading: isLoadingQuote } = useQuery<Quote>({
    queryKey: ["/api/quotes/daily"],
  });

  // State for current displayed quote (can be daily or random)
  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);

  // Update current quote when daily quote loads and track view
  useEffect(() => {
    if (dailyQuote) {
      setCurrentQuote(dailyQuote);
      // Track that this quote was viewed
      fetch(`/api/preferences/${DEFAULT_USER_ID}/view/${dailyQuote.id}`, {
        method: 'POST'
      }).catch(console.error);
    }
  }, [dailyQuote]);

  // Track view when current quote changes
  useEffect(() => {
    if (currentQuote && currentQuote !== dailyQuote) {
      fetch(`/api/preferences/${DEFAULT_USER_ID}/view/${currentQuote.id}`, {
        method: 'POST'
      }).catch(console.error);
    }
  }, [currentQuote, dailyQuote]);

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

  const handleRefreshQuote = async () => {
    try {
      const response = await fetch('/api/quotes/random');
      if (response.ok) {
        const newQuote = await response.json();
        setCurrentQuote(newQuote);
        toast({
          title: "New quote loaded!",
          description: "Here's some fresh inspiration for you.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load new quote. Please try again.",
        variant: "destructive",
      });
    }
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

  // Debounced handlers to prevent excessive API calls
  const handleFontSizeChange = useCallback((value: number[]) => {
    const newSize = value[0];
    setLocalFontSize(newSize);
    
    // Clear existing timeout
    if (fontSizeTimeout.current) {
      clearTimeout(fontSizeTimeout.current);
    }
    
    // Set new timeout
    fontSizeTimeout.current = setTimeout(() => {
      updatePreferencesMutation.mutate({ fontSize: newSize.toString() });
    }, 300);
  }, [updatePreferencesMutation]);

  const handleOpacityChange = useCallback((value: number[]) => {
    const newOpacity = value[0];
    setLocalOpacity(newOpacity);
    
    // Clear existing timeout
    if (opacityTimeout.current) {
      clearTimeout(opacityTimeout.current);
    }
    
    // Set new timeout
    opacityTimeout.current = setTimeout(() => {
      updatePreferencesMutation.mutate({ overlayOpacity: newOpacity.toString() });
    }, 300);
  }, [updatePreferencesMutation]);

  // Sync local state with preferences
  useEffect(() => {
    if (preferences) {
      setLocalFontSize(parseInt(preferences.fontSize || "24"));
      setLocalOpacity(parseInt(preferences.overlayOpacity || "30"));
    }
  }, [preferences]);

  // Theme toggle
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
    toast({
      title: `${isDarkMode ? 'Light' : 'Dark'} mode activated!`,
      description: `Switched to ${isDarkMode ? 'light' : 'dark'} theme.`,
    });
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

  if (!currentQuote) {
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
        overlayOpacity={localOpacity} 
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
            quote={currentQuote}
            isFavorite={isQuoteFavorite(currentQuote.id)}
            onRefresh={handleRefreshQuote}
            onToggleFavorite={handleToggleFavorite}
            onShare={handleShare}
            fontSize={localFontSize}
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
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Font Size Control */}
              <div>
                <Label className="block text-white text-sm font-medium mb-3">
                  Font Size
                </Label>
                <div className="flex items-center space-x-4">
                  <span className="text-white/60 text-sm">A</span>
                  <Slider
                    value={[localFontSize]}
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
                    value={[localOpacity]}
                    onValueChange={handleOpacityChange}
                    min={0}
                    max={80}
                    step={5}
                    className="flex-1"
                  />
                  <span className="text-white/60 text-sm">
                    {localOpacity}%
                  </span>
                </div>
              </div>

              {/* Theme Toggle */}
              <div>
                <Label className="block text-white text-sm font-medium mb-3">
                  Theme
                </Label>
                <Button
                  onClick={toggleTheme}
                  variant="ghost"
                  className="w-full justify-start text-white hover:bg-white/10 border border-white/30"
                >
                  {isDarkMode ? (
                    <>
                      <Sun className="w-4 h-4 mr-2" />
                      Light Mode
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 mr-2" />
                      Dark Mode
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap gap-4 justify-center lg:justify-start">
              <Button
                onClick={changeBackground}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                <Image className="w-4 h-4 mr-2" />
                Change Background
              </Button>
              
              <Button
                onClick={() => setShowCustomQuoteModal(true)}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Custom Quote
              </Button>

              <Button
                onClick={() => window.location.href = '/history'}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                <History className="w-4 h-4 mr-2" />
                Quote History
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
      
      <CustomQuoteModal
        isOpen={showCustomQuoteModal}
        onClose={() => setShowCustomQuoteModal(false)}
      />
    </div>
  );
}
