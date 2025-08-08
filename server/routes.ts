import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuoteSchema, insertUserPreferencesSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all quotes
  app.get("/api/quotes", async (req, res) => {
    try {
      const { category, search } = req.query;
      
      let quotes;
      if (search && typeof search === "string") {
        quotes = await storage.searchQuotes(search);
      } else if (category && typeof category === "string") {
        quotes = await storage.getQuotesByCategory(category);
      } else {
        quotes = await storage.getAllQuotes();
      }
      
      res.json(quotes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quotes" });
    }
  });

  // Get daily quote (same quote for the entire day)
  app.get("/api/quotes/daily", async (req, res) => {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
      const quote = await storage.getDailyQuote(today);
      if (!quote) {
        return res.status(404).json({ error: "No quotes available" });
      }
      res.json(quote);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch daily quote" });
    }
  });

  // Get random quote (for "New Quote" button)
  app.get("/api/quotes/random", async (req, res) => {
    try {
      const quote = await storage.getRandomQuote();
      if (!quote) {
        return res.status(404).json({ error: "No quotes available" });
      }
      res.json(quote);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch random quote" });
    }
  });

  // Get specific quote
  app.get("/api/quotes/:id", async (req, res) => {
    try {
      const quote = await storage.getQuote(req.params.id);
      if (!quote) {
        return res.status(404).json({ error: "Quote not found" });
      }
      res.json(quote);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quote" });
    }
  });

  // Create new quote
  app.post("/api/quotes", async (req, res) => {
    try {
      const validatedData = insertQuoteSchema.parse(req.body);
      const quote = await storage.createQuote(validatedData);
      res.status(201).json(quote);
    } catch (error) {
      res.status(400).json({ error: "Invalid quote data" });
    }
  });

  // Get user preferences
  app.get("/api/preferences/:userId", async (req, res) => {
    try {
      let preferences = await storage.getUserPreferences(req.params.userId);
      if (!preferences) {
        // Create default preferences for new user
        preferences = await storage.createUserPreferences(req.params.userId, {
          favoriteQuoteIds: [],
          fontSize: "24",
          overlayOpacity: "30"
        });
      }
      res.json(preferences);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user preferences" });
    }
  });

  // Update user preferences
  app.patch("/api/preferences/:userId", async (req, res) => {
    try {
      const validatedData = insertUserPreferencesSchema.partial().parse(req.body);
      const preferences = await storage.updateUserPreferences(req.params.userId, validatedData);
      res.json(preferences);
    } catch (error) {
      res.status(400).json({ error: "Invalid preferences data" });
    }
  });

  // Toggle favorite quote
  app.post("/api/preferences/:userId/favorites/:quoteId", async (req, res) => {
    try {
      const { userId, quoteId } = req.params;
      const preferences = await storage.getUserPreferences(userId);
      
      if (!preferences) {
        return res.status(404).json({ error: "User preferences not found" });
      }

      const favoriteIds = preferences.favoriteQuoteIds || [];
      const isAlreadyFavorite = favoriteIds.includes(quoteId);
      
      let updatedFavorites;
      if (isAlreadyFavorite) {
        updatedFavorites = favoriteIds.filter(id => id !== quoteId);
      } else {
        updatedFavorites = [...favoriteIds, quoteId];
      }

      const updatedPreferences = await storage.updateUserPreferences(userId, {
        favoriteQuoteIds: updatedFavorites
      });

      res.json({ 
        isFavorite: !isAlreadyFavorite, 
        preferences: updatedPreferences 
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to toggle favorite" });
    }
  });

  // Get favorite quotes
  app.get("/api/preferences/:userId/favorites", async (req, res) => {
    try {
      const preferences = await storage.getUserPreferences(req.params.userId);
      if (!preferences || !preferences.favoriteQuoteIds) {
        return res.json([]);
      }

      const favoriteQuotes = [];
      for (const quoteId of preferences.favoriteQuoteIds) {
        const quote = await storage.getQuote(quoteId);
        if (quote) favoriteQuotes.push(quote);
      }

      res.json(favoriteQuotes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch favorite quotes" });
    }
  });

  // Track quote view
  app.post("/api/preferences/:userId/view/:quoteId", async (req, res) => {
    try {
      const { userId, quoteId } = req.params;
      await storage.addViewedQuote(userId, quoteId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to track quote view" });
    }
  });

  // Get viewed quotes history
  app.get("/api/preferences/:userId/history", async (req, res) => {
    try {
      const viewedQuotes = await storage.getViewedQuotes(req.params.userId);
      res.json(viewedQuotes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quote history" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
