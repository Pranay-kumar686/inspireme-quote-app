import React, { useState } from "react";
import { BACKGROUND_IMAGES } from "@/lib/constants";

interface BackgroundContainerProps {
  overlayOpacity: number;
  onBackgroundChange?: () => void;
}

export function BackgroundContainer({ overlayOpacity, onBackgroundChange }: BackgroundContainerProps) {
  const [currentBackgroundIndex, setCurrentBackgroundIndex] = useState(0);

  const changeBackground = () => {
    setCurrentBackgroundIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
    onBackgroundChange?.();
  };

  const currentBackground = BACKGROUND_IMAGES[currentBackgroundIndex];

  // Expose changeBackground function to parent through ref or callback
  React.useEffect(() => {
    (window as any).changeBackgroundImage = changeBackground;
  }, []);

  return (
    <div className="fixed inset-0 transition-all duration-1000 ease-in-out">
      <img
        src={currentBackground.url}
        alt={currentBackground.description}
        className="w-full h-full object-cover"
        loading="lazy"
      />
      <div 
        className="absolute inset-0 bg-black transition-opacity duration-300"
        style={{ opacity: overlayOpacity / 100 }}
      />
    </div>
  );
}
