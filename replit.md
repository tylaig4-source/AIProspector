# Overview

LeadPro is a comprehensive B2B lead generation and automation platform that combines Google Maps prospecting, data enrichment, sales funnel management, and AI-powered automation. The platform integrates data collection, analysis, personalized approach customization, and multi-channel execution (WhatsApp, webhooks, AI) to transform prospecting and customer service into an automated, scalable, and intelligent process.

## Target Audience
- B2B companies focused on active sales
- Marketing and prospecting agencies  
- Sales representatives and distributors
- SaaS, consulting, and startups with recurring sales
- E-commerces needing to capture and nurture leads before conversion

## Key Problems Solved
- Manual and inefficient lead research
- Lack of complete data for contact qualification
- Generic approaches that reduce conversion
- Disorganization in commercial follow-up
- Lost opportunities due to slow first contact
- Difficulty integrating channels and automations in one system

## Current Implementation Status
- ✓ Complete project infrastructure with PostgreSQL, authentication, and routing
- ✓ Core pages: Dashboard, Google Maps Search, Leads, Funnel, Automations, Chats, Webhooks, Settings
- ✓ Database schema for leads, funnel stages, search templates, and user management
- ✓ Advanced Automations system with workflow builder, triggers, actions, and conditions
- ✓ Comprehensive Leads management with Kanban board view and drag-and-drop functionality
- ✓ Real-time Chats interface with message history, contact management, and WhatsApp integration
- ✓ Complete AdminWhiteLabel page for platform customization (logo, colors, domain, branding)
- ✓ Mock data integration with realistic lead and automation examples
- → Next: Complete backend API implementation and real data integration

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with **React 18** using TypeScript and Vite as the build tool. The application uses a modern component-based architecture with:

- **UI Framework**: shadcn/ui components built on top of Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Authentication**: Session-based authentication integrated with Replit's OIDC system

The frontend follows a feature-based structure with reusable components, custom hooks, and centralized API communication through a query client abstraction.

## Backend Architecture
The backend is built with **Express.js** and TypeScript, structured as a REST API with:

- **Database ORM**: Drizzle ORM for type-safe database operations and migrations
- **Authentication**: Passport.js with OpenID Connect (OIDC) strategy for Replit integration
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **API Design**: RESTful endpoints with consistent error handling and request logging middleware
- **Environment**: Development server with hot reloading via Vite integration

The backend uses a repository pattern with a storage interface that abstracts database operations, making the system testable and maintainable.

## Data Storage
The system uses **PostgreSQL** as the primary database with:

- **Schema Management**: Drizzle migrations with versioned schema changes
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Tables**: Users, search templates, funnel stages, leads, OAuth configurations, and session storage
- **Relationships**: Properly normalized tables with foreign key constraints and cascade deletes
- **Indexing**: Strategic indexes for session expiration and user-based queries

## Authentication and Authorization
Authentication is handled through Replit's OAuth system with:

- **OIDC Integration**: OpenID Connect discovery for Replit identity provider
- **Session Management**: Server-side sessions stored in PostgreSQL with configurable TTL
- **User Management**: Automatic user creation/updates with profile synchronization
- **Route Protection**: Middleware-based authentication checks for protected endpoints
- **Security**: HTTP-only cookies with secure flags and CSRF protection

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL driver for database connectivity
- **drizzle-orm** and **drizzle-kit**: Type-safe ORM with schema management and migrations
- **@tanstack/react-query**: Powerful data synchronization and caching for React
- **@radix-ui/** components: Accessible, unstyled UI primitives for building the interface
- **tailwindcss**: Utility-first CSS framework for styling and responsive design

### Authentication and Security
- **passport** and **openid-client**: OAuth 2.0/OIDC authentication with Replit integration
- **express-session** and **connect-pg-simple**: Session management with PostgreSQL storage
- **@hookform/resolvers** and **zod**: Form validation with runtime type checking

### Development and Build Tools
- **vite**: Fast development server and optimized production builds
- **typescript**: Static type checking for both frontend and backend code
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for Replit environment
- **esbuild**: Fast JavaScript bundler for server-side code compilation

### UI and User Experience
- **wouter**: Lightweight routing library for single-page application navigation
- **react-hook-form**: Performant forms library with minimal re-renders
- **class-variance-authority** and **clsx**: Utility functions for conditional CSS classes
- **lucide-react**: Icon library with consistent design language
- **date-fns**: Date manipulation and formatting utilities

The platform is designed to be deployed on Replit with automatic database provisioning and environment configuration, making it easy to develop and deploy in a cloud-native environment.