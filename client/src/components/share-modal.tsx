import React from "react";
import { X, Twitter, Facebook, Linkedin, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { type Quote } from "@shared/schema";
import { SOCIAL_SHARE_URLS } from "@/lib/constants";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  quote: Quote | null;
}

export function ShareModal({ isOpen, onClose, quote }: ShareModalProps) {
  const { toast } = useToast();
  const [copied, setCopied] = React.useState(false);

  if (!quote) return null;

  const shareText = `"${quote.text}" - ${quote.author}`;
  const currentUrl = window.location.href;

  const handleSocialShare = (platform: keyof typeof SOCIAL_SHARE_URLS) => {
    const url = SOCIAL_SHARE_URLS[platform](quote.text, quote.author);
    window.open(url, '_blank', 'width=600,height=400');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${currentUrl}`);
      setCopied(true);
      toast({
        title: "Copied to clipboard!",
        description: "The quote has been copied to your clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again or copy manually.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-2xl border-0">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900 text-center">
            Share This Quote
          </DialogTitle>
          <p className="text-gray-600 text-center">Spread the inspiration with others</p>
        </DialogHeader>
        
        <div className="grid grid-cols-2 gap-4 mt-6">
          <Button
            onClick={() => handleSocialShare('twitter')}
            className="flex items-center justify-center p-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors"
          >
            <Twitter className="w-5 h-5 mr-2" />
            Twitter
          </Button>
          <Button
            onClick={() => handleSocialShare('facebook')}
            className="flex items-center justify-center p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
          >
            <Facebook className="w-5 h-5 mr-2" />
            Facebook
          </Button>
          <Button
            onClick={() => handleSocialShare('linkedin')}
            className="flex items-center justify-center p-4 bg-blue-800 hover:bg-blue-900 text-white rounded-xl transition-colors"
          >
            <Linkedin className="w-5 h-5 mr-2" />
            LinkedIn
          </Button>
          <Button
            onClick={handleCopyLink}
            variant="outline"
            className="flex items-center justify-center p-4 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl transition-colors border-gray-300"
          >
            {copied ? (
              <>
                <Check className="w-5 h-5 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5 mr-2" />
                Copy Link
              </>
            )}
          </Button>
        </div>
        
        <Button
          onClick={onClose}
          variant="outline"
          className="w-full mt-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl transition-colors"
        >
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
}
