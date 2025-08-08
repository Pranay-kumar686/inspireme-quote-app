import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Filter, RefreshCw } from "lucide-react";
import { BackgroundContainer } from "@/components/background-container";
import { ShareModal } from "@/components/share-modal";
import { QuoteCard } from "@/components/quote-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { type Quote, type UserPreferences } from "@shared/schema";
import { DEFAULT_USER_ID, CATEGORIES } from "@/lib/constants";
import { apiRequest } from "@/lib/queryClient";

export default function Browse() {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [quoteToShare, setQuoteToShare] = useState<Quote | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Build query parameters
  const queryParams = new URLSearchParams();
  if (searchQuery) queryParams.set("search", searchQuery);
  if (selectedCategory !== "all") queryParams.set("category", selectedCategory);
  
  const queryString = queryParams.toString();
  const apiUrl = queryString ? `/api/quotes?${queryString}` : "/api/quotes";

  // Fetch quotes based on search and filter
  const { data: quotes = [], isLoading, refetch } = useQuery<Quote[]>({
    queryKey: [apiUrl],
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
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/preferences", DEFAULT_USER_ID] });
      toast({
        title: data.isFavorite ? "Added to favorites!" : "Removed from favorites",
        description: data.isFavorite ? "Quote saved to your favorites." : "Quote removed from your favorites.",
      });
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

  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category);
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshed!",
      description: "Quote collection has been refreshed.",
    });
  };

  const isQuoteFavorite = (quoteId: string) => {
    return preferences?.favoriteQuoteIds?.includes(quoteId) || false;
  };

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
            <h1 className="text-4xl font-bold text-white mb-4">Browse Quotes</h1>
            <p className="text-white/80 text-lg">Discover inspiration from our collection</p>
          </div>

          {/* Search and Filter Section */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 lg:p-8 border border-white/20 mb-8">
            <div className="flex flex-col lg:flex-row gap-6 items-center">
              {/* Search Bar */}
              <div className="relative flex-1 max-w-md">
                <Input
                  type="text"
                  placeholder="Search quotes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 bg-white/20 backdrop-blur-sm border-white/30 text-white placeholder-white/60 focus:border-indigo-400 focus:ring-indigo-400/50"
                />
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-4 h-4" />
              </div>

              {/* Refresh Button */}
              <Button
                onClick={handleRefresh}
                variant="ghost"
                className="text-white hover:bg-white/10 border border-white/30"
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            </div>

            {/* Category Filters */}
            <div className="mt-6">
              <h3 className="text-lg font-medium text-white mb-4 flex items-center">
                <Filter className="w-4 h-4 mr-2" />
                Categories
              </h3>
              <div className="flex flex-wrap gap-3">
                {CATEGORIES.map((category) => (
                  <Button
                    key={category.value}
                    onClick={() => handleCategoryFilter(category.value)}
                    variant="ghost"
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
                      selectedCategory === category.value
                        ? "bg-indigo-500 border-indigo-400 text-white"
                        : "bg-white/20 border-white/30 text-white hover:bg-indigo-500/80 hover:border-indigo-400"
                    }`}
                  >
                    {category.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          {quotes.length === 0 ? (
            <div className="text-center">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-12 border border-white/20 max-w-md mx-auto">
                <Search className="w-16 h-16 text-white/40 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-white mb-4">No quotes found</h3>
                <p className="text-white/80 mb-6">
                  {searchQuery 
                    ? "Try adjusting your search terms or browse different categories."
                    : "No quotes available in this category."}
                </p>
                {(searchQuery || selectedCategory !== "all") && (
                  <Button
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("all");
                    }}
                    className="bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {quotes.map((quote) => (
                  <QuoteCard
                    key={quote.id}
                    quote={quote}
                    isFavorite={isQuoteFavorite(quote.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onShare={handleShare}
                    fontSize={parseInt(preferences?.fontSize || "20")}
                    showRefreshButton={false}
                  />
                ))}
              </div>

              <div className="text-center mt-8">
                <p className="text-white/80">
                  Showing {quotes.length} quote{quotes.length !== 1 ? 's' : ''}
                  {searchQuery && ` for "${searchQuery}"`}
                  {selectedCategory !== "all" && ` in ${selectedCategory}`}
                </p>
              </div>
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
