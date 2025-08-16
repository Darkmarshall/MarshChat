# ClassMate - Student Social Platform

## Overview

ClassMate is a full-stack social platform designed specifically for students to connect, share ideas, and get academic assistance. The application features a React frontend with Express.js backend, PostgreSQL database with Drizzle ORM, and includes an AI assistant called "Marsh Bot" powered by OpenAI's API. Students can create posts, chat with each other, manage friendships, receive notifications, and interact with the AI tutoring system for academic support.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript**: Single-page application built with React 18 and TypeScript for type safety
- **Wouter**: Lightweight client-side routing instead of React Router
- **TanStack Query**: Server state management for API calls, caching, and synchronization
- **Vite**: Build tool and development server for fast development experience
- **shadcn/ui + Tailwind CSS**: Component library built on Radix UI primitives with Tailwind for styling
- **Responsive Design**: Mobile-first approach with responsive navigation (bottom nav on mobile, sidebar on desktop)

### Backend Architecture
- **Express.js**: RESTful API server with middleware for logging, error handling, and file uploads
- **Drizzle ORM**: Type-safe SQL query builder and schema management for PostgreSQL
- **Passport.js**: Authentication middleware integrated with Replit's OIDC system
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple
- **File Upload**: Multer middleware for handling media attachments (images, documents, audio, video)
- **OpenAI Integration**: GPT-4o model for the Marsh Bot AI assistant functionality

### Data Architecture
- **PostgreSQL Database**: Primary data store with the following key entities:
  - Users (authentication, profiles, preferences)
  - Posts (content, media, visibility settings)
  - Comments and Likes (social interactions)
  - Friendships (relationship management)
  - Conversations and Messages (chat system)
  - Notifications (real-time updates)
  - Sessions (authentication state)
- **Drizzle Schema**: Strongly-typed database schema with relations and enums
- **Database Migrations**: Version-controlled schema changes through drizzle-kit

### Authentication & Authorization
- **Replit OIDC**: OpenID Connect integration for university authentication
- **Session-based Auth**: Secure server-side sessions with PostgreSQL storage
- **Protected Routes**: Middleware-based route protection on both client and server
- **User Context**: React context for authentication state management

### Real-time Features
- **Notification System**: Database-driven notifications with count tracking
- **Message System**: Direct messaging between users and AI bot interactions
- **Auto-refresh**: Periodic query refetching for live data updates

### AI Integration
- **Marsh Bot**: Educational AI assistant using OpenAI's GPT-4o model
- **Context-aware Responses**: AI can analyze post content and provide academic assistance
- **Conversation Memory**: Maintains context within chat sessions
- **Content Analysis**: Automatic topic extraction and sentiment analysis for posts

## External Dependencies

### Core Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Replit Authentication**: University-based OIDC authentication system
- **OpenAI API**: GPT-4o model for AI assistant functionality

### Frontend Libraries
- **Radix UI**: Accessible component primitives for the design system
- **Lucide React**: Icon library for consistent iconography
- **date-fns**: Date formatting and manipulation utilities
- **React Hook Form**: Form state management and validation

### Backend Services
- **Multer**: File upload handling for media attachments
- **Express Session**: Session management middleware
- **Passport.js**: Authentication middleware framework

### Development Tools
- **TypeScript**: Static type checking across the entire stack
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS + Autoprefixer**: CSS processing and vendor prefixing
- **Tailwind CSS**: Utility-first CSS framework for styling