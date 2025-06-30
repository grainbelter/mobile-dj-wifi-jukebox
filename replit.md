# Music Queue Application

## Overview

This is a collaborative music queueing application that allows users to create or join music rooms and manage a shared queue in real-time. The application features a host mode for room creators and a guest mode for participants, with real-time synchronization via WebSockets.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: React hooks with TanStack Query for API state management
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **WebSocket**: Native WebSocket server for real-time communication
- **Database**: PostgreSQL with Drizzle ORM
- **Data Storage**: Neon Database (serverless PostgreSQL)
- **Session Management**: Connect-pg-simple for PostgreSQL session storage

### Key Components

#### Database Schema
- **Rooms**: Store room information with unique 4-digit codes and host identification
- **Queue Items**: Store song requests with position tracking and requester information

#### WebSocket Communication
- Real-time messaging for queue updates, user count changes, and error handling
- Connection management with automatic reconnection logic
- Room-based message broadcasting

#### Storage Layer
- Abstract storage interface with in-memory implementation for development
- Prepared for PostgreSQL integration via Drizzle ORM
- Support for room management and queue operations

## Data Flow

1. **Room Creation**: Host creates a room, receives unique 4-digit code
2. **Guest Joining**: Guests join using room code via WebSocket connection
3. **Queue Management**: Users add songs from predefined list to shared queue
4. **Real-time Updates**: All room participants receive instant updates via WebSocket
5. **Connection Monitoring**: Client-side connection status with automatic reconnection

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL client
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management
- **ws**: WebSocket library for real-time communication

### UI Dependencies
- **@radix-ui/***: Comprehensive set of UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for components
- **lucide-react**: Icon library

### Development Tools
- **vite**: Fast build tool and dev server
- **typescript**: Type safety across the stack
- **drizzle-kit**: Database migration and introspection tool

## Deployment Strategy

### Build Process
- Client builds to `dist/public` directory
- Server builds using esbuild with Node.js target
- Static assets served from client build directory

### Environment Configuration
- Database connection via `DATABASE_URL` environment variable
- Development mode with Vite dev server and hot reload
- Production mode serves static files through Express

### PWA Features
- Service worker for offline capability
- Web app manifest for mobile installation
- Responsive design for mobile and desktop

## Changelog
- June 28, 2025: Initial Phase 1 MVP setup - room creation, WebSocket queue, hard-coded songs
- June 28, 2025: Phase 2 implementation - dynamic music library, file scanning, search, HTML5 audio player, persistent JSON storage
- June 29, 2025: Phase 3 advanced features - ID3 metadata extraction, album art thumbnails, enhanced queue management with voting/reordering, multi-format audio support, volume controls, shuffle/repeat modes, improved UI components
- June 29, 2025: Phase 4 mobile distribution - Capacitor integration for native mobile app, local file system access, mobile-optimized host interface, APK distribution setup
- June 29, 2025: Advanced network features - Zero-configuration discovery with mDNS, cross-platform iOS/Android compatibility, enhanced mobile UI components, professional distribution guide
- June 29, 2025: Optional WiFi hotspot mode - Added dual connection methods with WiFi network (recommended) and WiFi hotspot (no existing WiFi needed) options, comprehensive user documentation updated for both modes
- June 30, 2025: Production deployment fixes - Resolved critical "rooms is not defined" API error, implemented comprehensive CORS configuration, added health check endpoints, enhanced mobile debugging capabilities, successful room creation and WebSocket connectivity confirmed
- June 30, 2025: React state management and deployment caching resolved - Applied React state reference equality fixes using spread operator, resolved deployment-level caching through production build, created comprehensive troubleshooting documentation, music library now displays 5 songs with working queue functionality confirmed
- June 30, 2025: Complete jukebox transformation - Implemented audio streaming system, automatic album art generation, enhanced queue display with voting, host control panel with lyrics/karaoke toggles, visual folder browser, and guest-friendly landing page at root domain for easy access

## Distribution Strategy
The project has pivoted from cloud deployment to distributable mobile app creation. The goal is to enable anyone to download and install the app on their spare phone to host music queues with their own music collection.

### Technical Approach:
- **Capacitor**: Package React web app as native mobile app
- **Local Storage**: Music files stored on device in Documents/Music folder
- **Local Server**: App creates HTTP server for guest connections
- **APK Distribution**: Direct download and installation on Android devices

### User Flow:
1. Download and install APK on spare phone
2. Copy music files to Documents/Music folder
3. Start server and share room code
4. Guests connect via web browser using local network
5. Collaborative music queue with voting and real-time updates

## User Preferences

Preferred communication style: Simple, everyday language.
Project vision: Create distributable tool for the world to use with their own music collections.