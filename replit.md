# Overview

TherapyBook is a department booking system built for managing therapy appointments, therapists, and patients. It's a full-stack web application with a React frontend and Express.js backend, designed to streamline the scheduling and management of therapy sessions within a healthcare department.

The system provides a comprehensive dashboard for viewing appointment statistics, a schedule grid for visualizing and managing appointments across therapists, and dedicated management pages for therapists and patients. The application supports appointment booking with existing or new patients, real-time availability checking, and complete CRUD operations for all entities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built with **React 18** using TypeScript and follows a component-based architecture. Key architectural decisions include:

- **Routing**: Uses Wouter for lightweight client-side routing instead of React Router to minimize bundle size
- **State Management**: Leverages TanStack Query (React Query) for server state management, eliminating the need for complex global state solutions like Redux
- **UI Framework**: Implements shadcn/ui components built on Radix UI primitives with Tailwind CSS for consistent, accessible design
- **Form Handling**: Uses React Hook Form with Zod validation for type-safe form management
- **Styling**: Tailwind CSS with custom CSS variables for theming, supporting both light and dark modes

The frontend follows a feature-based directory structure with shared components, hooks, and utilities. Components are organized into pages, UI components, and feature-specific components.

## Backend Architecture

The backend uses **Express.js** with TypeScript in ESM format. Architectural patterns include:

- **Storage Layer**: Implements a storage interface pattern with in-memory implementation for development, designed to be easily swapped for database implementations
- **API Design**: RESTful API endpoints with consistent error handling and logging middleware
- **Validation**: Uses Zod schemas shared between frontend and backend for type safety
- **Development Setup**: Integrated with Vite for hot module replacement during development

The server uses middleware for request logging, JSON parsing, and error handling. Routes are modularized and registered through a central router system.

## Data Storage

Currently uses **in-memory storage** with a well-defined interface that can be easily replaced with persistent storage:

- **Database Ready**: Configured for PostgreSQL with Drizzle ORM for future migration
- **Schema Design**: Defines therapists, patients, and appointments tables with proper relationships
- **Type Safety**: Uses Drizzle with Zod for runtime and compile-time type safety

The storage interface supports all CRUD operations and includes specialized methods for appointment scheduling, availability checking, and relationship queries.

## Authentication & Authorization

The current implementation doesn't include authentication, indicating it's designed for internal department use or will have authentication added later. The session configuration suggests preparation for user authentication.

## Build & Deployment

- **Development**: Uses Vite with HMR for fast development cycles
- **Production**: Builds to static assets with server-side rendering support
- **Bundling**: Uses esbuild for fast server compilation and Vite for client bundling

# External Dependencies

## Database & ORM
- **Drizzle ORM**: Modern TypeScript ORM for type-safe database operations
- **@neondatabase/serverless**: Prepared for Neon PostgreSQL integration
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## UI & Design System
- **Radix UI**: Comprehensive set of accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library with consistent design
- **class-variance-authority**: For managing component variants
- **embla-carousel-react**: Carousel component for UI interactions

## State Management & Data Fetching
- **TanStack Query**: Server state management with caching, background updates, and optimistic updates
- **React Hook Form**: Form state management with minimal re-renders
- **Zod**: Schema validation for runtime type checking

## Routing & Navigation
- **Wouter**: Lightweight routing library for React applications

## Development Tools
- **Vite**: Fast build tool with HMR support
- **TypeScript**: Static typing for better developer experience
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling

## Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional className utility
- **nanoid**: Unique ID generation
- **cmdk**: Command palette component