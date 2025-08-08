import { type Quote, type InsertQuote, type UserPreferences, type InsertUserPreferences, categories } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Quote operations
  getQuote(id: string): Promise<Quote | undefined>;
  getAllQuotes(): Promise<Quote[]>;
  getQuotesByCategory(category: string): Promise<Quote[]>;
  searchQuotes(query: string): Promise<Quote[]>;
  getRandomQuote(): Promise<Quote | undefined>;
  getDailyQuote(date: string): Promise<Quote | undefined>;
  createQuote(quote: InsertQuote): Promise<Quote>;
  
  // User preferences
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  updateUserPreferences(userId: string, preferences: Partial<InsertUserPreferences>): Promise<UserPreferences>;
  createUserPreferences(userId: string, preferences: InsertUserPreferences): Promise<UserPreferences>;
  
  // Quote viewing history
  addViewedQuote(userId: string, quoteId: string): Promise<void>;
  getViewedQuotes(userId: string): Promise<Quote[]>;
}

export class MemStorage implements IStorage {
  private quotes: Map<string, Quote>;
  private userPreferences: Map<string, UserPreferences>;

  constructor() {
    this.quotes = new Map();
    this.userPreferences = new Map();
    this.seedQuotes();
  }

  private seedQuotes() {
    const seedQuotes: InsertQuote[] = [
      {
        text: "The only way to do great work is to love what you do. Stay hungry, stay foolish, and never stop believing in yourself.",
        author: "Steve Jobs",
        category: "motivation"
      },
      {
        text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        author: "Winston Churchill",
        category: "success"
      },
      {
        text: "The best time to plant a tree was 20 years ago. The second best time is now.",
        author: "Chinese Proverb",
        category: "wisdom"
      },
      {
        text: "Happiness is not something ready made. It comes from your own actions.",
        author: "Dalai Lama",
        category: "happiness"
      },
      {
        text: "Life is what happens to you while you're busy making other plans.",
        author: "John Lennon",
        category: "life"
      },
      {
        text: "The future belongs to those who believe in the beauty of their dreams.",
        author: "Eleanor Roosevelt",
        category: "motivation"
      },
      {
        text: "It is during our darkest moments that we must focus to see the light.",
        author: "Aristotle",
        category: "wisdom"
      },
      {
        text: "Success is not the key to happiness. Happiness is the key to success.",
        author: "Albert Schweitzer",
        category: "success"
      },
      {
        text: "The purpose of our lives is to be happy.",
        author: "Dalai Lama",
        category: "happiness"
      },
      {
        text: "Life is 10% what happens to you and 90% how you react to it.",
        author: "Charles R. Swindoll",
        category: "life"
      },
      {
        text: "Believe you can and you're halfway there.",
        author: "Theodore Roosevelt",
        category: "motivation"
      },
      {
        text: "The only true wisdom is in knowing you know nothing.",
        author: "Socrates",
        category: "wisdom"
      },
      {
        text: "Don't be afraid to give up the good to go for the great.",
        author: "John D. Rockefeller",
        category: "success"
      },
      {
        text: "Happiness is not by chance, but by choice.",
        author: "Jim Rohn",
        category: "happiness"
      },
      {
        text: "In the end, it's not the years in your life that count. It's the life in your years.",
        author: "Abraham Lincoln",
        category: "life"
      }
    ];

    seedQuotes.forEach(quote => {
      const id = randomUUID();
      this.quotes.set(id, { ...quote, id, createdAt: new Date() });
    });
  }

  async getQuote(id: string): Promise<Quote | undefined> {
    return this.quotes.get(id);
  }

  async getAllQuotes(): Promise<Quote[]> {
    return Array.from(this.quotes.values());
  }

  async getQuotesByCategory(category: string): Promise<Quote[]> {
    return Array.from(this.quotes.values()).filter(quote => 
      category === "all" || quote.category === category
    );
  }

  async searchQuotes(query: string): Promise<Quote[]> {
    const searchTerm = query.toLowerCase();
    return Array.from(this.quotes.values()).filter(quote =>
      quote.text.toLowerCase().includes(searchTerm) ||
      quote.author.toLowerCase().includes(searchTerm) ||
      quote.category.toLowerCase().includes(searchTerm)
    );
  }

  async getRandomQuote(): Promise<Quote | undefined> {
    const quotes = Array.from(this.quotes.values());
    if (quotes.length === 0) return undefined;
    const randomIndex = Math.floor(Math.random() * quotes.length);
    return quotes[randomIndex];
  }

  async getDailyQuote(date: string): Promise<Quote | undefined> {
    const quotes = Array.from(this.quotes.values());
    if (quotes.length === 0) return undefined;
    
    // Use date as seed for consistent daily quote
    const dateHash = this.hashCode(date);
    const quoteIndex = Math.abs(dateHash) % quotes.length;
    return quotes[quoteIndex];
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return hash;
  }

  async createQuote(insertQuote: InsertQuote): Promise<Quote> {
    const id = randomUUID();
    const quote: Quote = { ...insertQuote, id, createdAt: new Date() };
    this.quotes.set(id, quote);
    return quote;
  }

  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    return this.userPreferences.get(userId);
  }

  async updateUserPreferences(userId: string, preferences: Partial<InsertUserPreferences>): Promise<UserPreferences> {
    const existing = this.userPreferences.get(userId);
    const updated: UserPreferences = {
      id: userId,
      favoriteQuoteIds: existing?.favoriteQuoteIds || [],
      fontSize: existing?.fontSize || "24",
      overlayOpacity: existing?.overlayOpacity || "30",
      lastDailyQuoteId: existing?.lastDailyQuoteId || null,
      lastDailyQuoteDate: existing?.lastDailyQuoteDate || null,
      viewedQuotes: existing?.viewedQuotes || [],
      ...preferences
    };
    this.userPreferences.set(userId, updated);
    return updated;
  }

  async createUserPreferences(userId: string, preferences: InsertUserPreferences): Promise<UserPreferences> {
    const userPrefs: UserPreferences = {
      id: userId,
      favoriteQuoteIds: [],
      fontSize: "24",
      overlayOpacity: "30",
      lastDailyQuoteId: null,
      lastDailyQuoteDate: null,
      viewedQuotes: [],
      ...preferences
    };
    this.userPreferences.set(userId, userPrefs);
    return userPrefs;
  }

  async addViewedQuote(userId: string, quoteId: string): Promise<void> {
    let preferences = await this.getUserPreferences(userId);
    if (!preferences) {
      preferences = await this.createUserPreferences(userId, { viewedQuotes: [] });
    }
    
    const viewedQuotes = preferences.viewedQuotes || [];
    // Add to beginning of array and limit to last 20 quotes
    const updatedViewedQuotes = [quoteId, ...viewedQuotes.filter(id => id !== quoteId)].slice(0, 20);
    
    await this.updateUserPreferences(userId, { viewedQuotes: updatedViewedQuotes });
  }

  async getViewedQuotes(userId: string): Promise<Quote[]> {
    const preferences = await this.getUserPreferences(userId);
    if (!preferences || !preferences.viewedQuotes) {
      return [];
    }
    
    const viewedQuotes = [];
    for (const quoteId of preferences.viewedQuotes) {
      const quote = await this.getQuote(quoteId);
      if (quote) {
        viewedQuotes.push(quote);
      }
    }
    
    return viewedQuotes;
  }
}

export const storage = new MemStorage();
