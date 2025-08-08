# Overview

InspireMe is a daily inspirational quote application that combines beautiful quotes with stunning background images. The app allows users to discover daily motivation, browse quotes by category, save favorites, and share inspirational content. Built as a full-stack web application with a React frontend and Express backend, it provides a seamless experience for users seeking daily inspiration and wisdom.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built with React and TypeScript, utilizing a component-based architecture with modern tooling:

- **Framework**: React with TypeScript for type safety and better development experience
- **Styling**: Tailwind CSS for utility-first styling with shadcn/ui components for consistent UI patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Build Tool**: Vite for fast development and optimized production builds
- **Components**: Extensive use of Radix UI primitives through shadcn/ui for accessible, customizable components

The application follows a page-based structure with three main routes:
- Home page for daily quotes with customizable settings
- Browse page for exploring quotes by category and search
- Favorites page for saved quotes

## Backend Architecture
The server is built with Express.js and follows RESTful API principles:

- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints for quotes and user preferences
- **Storage**: In-memory storage implementation (MemStorage) that can be easily replaced with database storage
- **Data Validation**: Zod schemas for request/response validation
- **Development Setup**: Vite integration for seamless full-stack development experience

Key API endpoints include:
- Quote operations (CRUD, search, random daily quote)
- User preference management (favorites, display settings)
- Category-based filtering and search functionality

## Data Storage Solutions
The application uses a flexible storage abstraction:

- **Storage Interface**: IStorage interface defines contract for data operations
- **Current Implementation**: In-memory storage with seeded quote data
- **Database Ready**: Drizzle ORM configuration prepared for PostgreSQL integration
- **Schema Management**: Shared TypeScript schemas between client and server using Drizzle and Zod

Database schema includes:
- Quotes table (id, text, author, category, timestamps)
- User preferences table (favorites, display settings, daily quote tracking)

## Data Management
- **Type Safety**: Shared TypeScript types between frontend and backend
- **Validation**: Zod schemas for runtime validation of data structures
- **Query Optimization**: React Query for intelligent caching and background updates
- **Error Handling**: Comprehensive error boundaries and user feedback systems

## UI/UX Architecture
- **Design System**: shadcn/ui components with Tailwind CSS for consistent theming
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Accessibility**: Radix UI primitives ensure WCAG compliance
- **Visual Hierarchy**: Dynamic background images with customizable overlay opacity
- **User Customization**: Font size and background opacity controls

# External Dependencies

## Core Framework Dependencies
- **React 18**: Frontend framework with modern features like concurrent rendering
- **Express.js**: Backend web framework for Node.js
- **TypeScript**: Static typing for both client and server code

## UI and Styling
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **shadcn/ui**: High-quality React components built on Radix UI primitives
- **Radix UI**: Comprehensive suite of accessible, unstyled UI components
- **Lucide React**: Icon library for consistent iconography

## Database and Data Management
- **Drizzle ORM**: Type-safe SQL toolkit and query builder
- **Neon Database**: Serverless PostgreSQL (configured but not yet connected)
- **Zod**: Schema validation library for TypeScript

## Development and Build Tools
- **Vite**: Fast build tool and development server
- **TanStack Query**: Powerful data fetching and state management
- **Wouter**: Lightweight routing library for React

## External Services
- **Unsplash**: High-quality background images via direct URLs
- **Google Fonts**: Inter font family for typography
- **Social Media APIs**: Share functionality for Twitter, Facebook, and LinkedIn

## Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx & tailwind-merge**: Conditional CSS class management
- **class-variance-authority**: Component variant management
- **React Hook Form**: Form state management with validation

The architecture is designed to be scalable and maintainable, with clear separation of concerns and modern development practices throughout the stack.