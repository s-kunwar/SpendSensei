# ExpenseTrack - Smart Expense Tracker

## Overview

ExpenseTrack is a personal finance management application that automatically tracks expenses from multiple sources including Gmail receipts, SMS banking alerts, payment app notifications, and manual entry. The application uses AI-powered categorization to organize expenses and provides analytics dashboards for financial insights.

**Core Purpose**: Simplify expense tracking by automating data ingestion from common sources (email, SMS, notifications) and providing intelligent categorization with visual analytics.

**Key Features**:
- Multi-source expense ingestion (Gmail, SMS, notifications, quick entry, receipt upload)
- AI-powered expense categorization and merchant detection
- Real-time analytics with category breakdowns and monthly trends
- Responsive design with Material Design 3 principles
- Dark/light theme support

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, built using Vite for fast development and optimized production builds.

**UI Component System**: 
- **shadcn/ui** components based on Radix UI primitives for accessible, customizable components
- **Tailwind CSS** for styling with a custom design system following Material Design 3 principles
- Component library includes forms, dialogs, cards, charts, and navigation elements
- Theme system with light/dark mode support via context provider

**State Management**:
- **TanStack Query (React Query)** for server state management, caching, and data fetching
- Local component state with React hooks for UI-specific state
- No global state management library (Redux/Zustand) - relies on React Query's cache

**Routing**: 
- **Wouter** - lightweight client-side routing library
- Main routes: Dashboard, Transactions, Analytics, and source-specific pages (Gmail, SMS, Notifications, Quick Entry, Upload)

**Design System**:
- Custom color palette with CSS custom properties for theming
- Spacing system based on Tailwind's scale (3, 4, 6, 8, 12)
- Typography using Inter font family from Google Fonts
- Responsive grid layouts (mobile-first, single column stacks to multi-column grids)

**Key Architectural Decisions**:
- **Problem**: Need consistent, accessible UI components
- **Solution**: shadcn/ui with Radix UI primitives
- **Rationale**: Provides accessibility out-of-the-box, full customization, and tree-shakeable components
- **Pros**: Type-safe, accessible, customizable, no runtime overhead
- **Cons**: More initial setup than prebuilt component libraries

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js

**API Design**: 
- RESTful API endpoints under `/api` prefix
- Routes for expenses CRUD operations, ingestion endpoints for different sources
- Validation using Zod schemas from shared types

**Request Processing Flow**:
1. Raw data ingestion (SMS, email, notification text)
2. Parsing and extraction of transaction details
3. AI categorization via external service
4. Storage in database as expense records
5. Optional creation of ingestion event logs

**Services Layer**:
- **AI Service** (`aiService.ts`): Handles expense categorization using keyword matching and pattern recognition
- **SMS Parser** (`smsParser.ts`): Extracts transaction data from banking SMS messages
- **Notification Parser** (`notificationParser.ts`): Parses payment app notification text

**Key Architectural Decisions**:
- **Problem**: Need to process unstructured text from multiple sources
- **Solution**: Parser services with regex patterns and keyword matching
- **Rationale**: Different sources have different formats requiring specialized parsing logic
- **Pros**: Modular, testable, extensible to new sources
- **Cons**: Requires maintenance as bank/app message formats change

### Data Storage

**Database**: PostgreSQL via Neon serverless driver

**ORM**: Drizzle ORM for type-safe database queries and schema management

**Schema Design**:
- **Users**: Basic user authentication (username, password)
- **Expenses**: Core expense records (amount, description, category, date, source, merchant, confidence)
- **Ingestion Events**: Audit log of raw data processing (source, raw content, parsed data, status)
- **Merchants**: Normalized merchant names and categories

**Category System**: 
- Fixed set of 12 categories (food, transport, entertainment, shopping, bills, housing, health, travel, subscriptions, personal, utilities, other)
- Defined as TypeScript literal types for type safety

**Source Types**: 
- Tracks origin of expense data (gmail, manual, quick, sms, notification)
- Enables filtering and analytics by data source

**Key Architectural Decisions**:
- **Problem**: Need type-safe database operations with good DX
- **Solution**: Drizzle ORM with schema-first design
- **Rationale**: Provides TypeScript types from schema, lightweight, SQL-like queries
- **Pros**: Type safety, minimal runtime overhead, migrations support
- **Cons**: Less feature-rich than Prisma, smaller community

### External Dependencies

**Database Service**: 
- **Neon Serverless PostgreSQL**: Managed PostgreSQL with serverless driver
- Connection via `@neondatabase/serverless` package with WebSocket support
- Environment variable: `DATABASE_URL`

**UI Libraries**:
- **Radix UI**: Headless accessible component primitives (~20 component packages)
- **Recharts**: Charting library for data visualization (pie charts, line charts)
- **Lucide React**: Icon library for consistent iconography
- **date-fns**: Date manipulation and formatting

**Form Management**:
- **React Hook Form**: Form state and validation
- **Zod**: Schema validation integrated with React Hook Form via `@hookform/resolvers`

**AI/Categorization**:
- Currently implemented as local keyword matching service
- Architecture supports integration with external AI APIs (OpenAI, Google Generative AI packages present but not actively used)

**Development Tools**:
- **Vite**: Build tool and dev server with HMR
- **Replit plugins**: Development banner, error overlay, cartographer for Replit environment
- **ESBuild**: Production server bundling

**Session Management**: 
- **express-session** with **connect-pg-simple** for PostgreSQL session store
- Alternative: **memorystore** for development/testing

**Key Architectural Decisions**:
- **Problem**: Need reliable managed database without infrastructure overhead
- **Solution**: Neon Serverless PostgreSQL
- **Rationale**: Serverless architecture matches Replit deployment model, auto-scaling
- **Pros**: No connection pooling needed, scales to zero, good free tier
- **Cons**: Vendor lock-in, cold start latency possible

**Build Strategy**:
- Client builds to `dist/public` via Vite
- Server builds to `dist/index.cjs` via ESBuild with selective bundling
- Allowlist pattern bundles critical dependencies, externalizes others to reduce syscalls and improve cold start times