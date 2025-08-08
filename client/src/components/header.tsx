import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Home, Heart, Search, Settings, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Header() {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/favorites", label: "Favorites", icon: Heart },
    { path: "/browse", label: "Browse", icon: Search },
  ];

  const isActive = (path: string) => location === path;

  return (
    <header className="relative z-10 p-4 lg:p-6">
      <nav className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-xl flex items-center justify-center">
            <Quote className="text-white w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-white">InspireMe</h1>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          {navItems.map((item) => (
            <Link key={item.path} href={item.path}>
              <Button
                variant="ghost"
                className={`text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200 ${
                  isActive(item.path) ? "text-white bg-white/10" : ""
                }`}
              >
                <item.icon className="w-4 h-4 mr-2" />
                {item.label}
              </Button>
            </Link>
          ))}
        </div>

        {/* Mobile Menu */}
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="sm" className="text-white">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="bg-black/90 backdrop-blur-md border-white/20">
            <div className="flex flex-col space-y-6 mt-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-white">Menu</h2>
              </div>
              <nav className="space-y-4">
                {navItems.map((item) => (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start text-white hover:text-indigo-400 hover:bg-white/10 transition-colors ${
                        isActive(item.path) ? "text-indigo-400 bg-white/10" : ""
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <item.icon className="w-5 h-5 mr-4" />
                      {item.label}
                    </Button>
                  </Link>
                ))}
              </nav>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
