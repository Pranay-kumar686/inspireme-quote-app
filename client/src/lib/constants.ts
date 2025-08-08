export const BACKGROUND_IMAGES = [
  {
    url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    description: "Mountain sunrise with golden light"
  },
  {
    url: "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    description: "Peaceful ocean sunset with warm colors"
  },
  {
    url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    description: "Mystical forest with sunbeams filtering through trees"
  },
  {
    url: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    description: "Serene mountain lake reflecting snow-capped peaks"
  },
  {
    url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    description: "Rolling green hills under cloudy sky"
  },
  {
    url: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    description: "Tropical beach with crystal clear water"
  },
  {
    url: "https://images.unsplash.com/photo-1464822759844-d150b9014e2a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    description: "Snow-capped mountain peaks at dawn"
  },
  {
    url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    description: "Starry night sky over silhouetted mountains"
  }
];

export const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "motivation", label: "Motivation" },
  { value: "wisdom", label: "Wisdom" },
  { value: "success", label: "Success" },
  { value: "life", label: "Life" },
  { value: "happiness", label: "Happiness" }
];

export const DEFAULT_USER_ID = "default-user";

export const SOCIAL_SHARE_URLS = {
  twitter: (text: string, author: string) => 
    `https://twitter.com/intent/tweet?text="${text}" - ${author}&hashtags=inspiration,quotes`,
  facebook: (text: string, author: string) => 
    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote="${text}" - ${author}`,
  linkedin: (text: string, author: string) => 
    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}&title=Inspirational Quote&summary="${text}" - ${author}`
};
