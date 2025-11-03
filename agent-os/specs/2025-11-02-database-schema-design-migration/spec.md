# Specification: Database Schema Design & Migration

## Goal
Establish a PostgreSQL database foundation using Supabase with comprehensive schema for users, events, tickets, and transactions, replacing the current JSON file storage system with a scalable, secure database solution.

## User Stories
- As an event organizer, I want my event data stored securely in a database so that it's reliable and can scale as my events grow
- As a developer, I want a well-designed schema with proper relationships and constraints so that data integrity is maintained automatically
- As a system administrator, I want migration tooling in place so that future schema changes can be applied consistently

## Specific Requirements

**Users Table Design**
- UUID primary key for user identification
- Email field with unique constraint for authentication
- Profile fields including full_name, created_at, and updated_at timestamps
- Role field (enum: 'organizer', 'attendee') to differentiate user types
- Integration with Supabase Auth for password management
- RLS policy allowing users to read their own profile and update their own data
- Public profiles readable by all authenticated users for organizer information
- Indexed on email for fast authentication lookups

**Events Table Design**
- UUID primary key for event identification
- Event detail fields: title, description, date, time, location, venue
- Pricing and capacity: price (numeric with 2 decimal places), total_tickets (integer)
- Media: image (text field storing URL to Supabase Storage)
- Categorization: category (text field for simple categorization)
- Ownership: organizer_id (foreign key to users.id with ON DELETE CASCADE)
- Status field (enum: 'draft', 'published', 'cancelled') for event lifecycle management
- Timestamps: created_at and updated_at for audit trail
- Check constraints: price >= 0, total_tickets > 0
- RLS policies: public read for published events, organizer-only write access
- Indexes on date, category, organizer_id, and status for common query patterns

**Tickets Table Design**
- UUID primary key for ticket identification
- Foreign key event_id referencing events.id with ON DELETE RESTRICT to prevent event deletion with tickets
- Customer information: customer_name, customer_email (required for guest purchases)
- Optional user_id foreign key to users.id for registered user purchases
- Purchase details: quantity (integer > 0), total_price (numeric with 2 decimal places)
- Status field (enum: 'confirmed', 'cancelled', 'checked_in') for ticket lifecycle
- Timestamp: purchased_at for purchase tracking
- Check constraint: quantity > 0, total_price >= 0
- RLS policies: users can read their own tickets (matched by email or user_id), event organizers can read tickets for their events
- Composite index on (event_id, status) for efficient inventory calculations
- Index on customer_email for ticket lookup

**Transactions Table Placeholder**
- UUID primary key for transaction identification
- Foreign key ticket_id referencing tickets.id
- Payment provider fields: provider (enum: 'bitpay'), provider_invoice_id, provider_status
- Payment amount: amount (numeric with 2 decimal places), currency (text, default 'USD')
- Status tracking: status (enum: 'pending', 'completed', 'failed', 'refunded')
- Timestamps: created_at, updated_at, completed_at
- This table structure is defined but implementation details deferred to BitPay integration feature
- RLS policies: users can read their own transactions, organizers can read transactions for their events

**Normalized Inventory Management**
- Do NOT include availableTickets field in events table (normalized approach)
- Available tickets calculated via SQL query: SELECT total_tickets - COALESCE(SUM(quantity), 0) FROM tickets WHERE event_id = ? AND status = 'confirmed'
- Create database view or helper function for efficient available ticket queries
- Prevents data synchronization issues between denormalized field and actual ticket records

**Supabase Connection Configuration**
- Install @supabase/supabase-js npm package
- Create environment variables: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
- Configure Supabase client in lib/supabase.ts as singleton instance
- Separate server-side and client-side Supabase clients for proper security context
- Server-side client for API routes with service role key for bypassing RLS when needed
- Client-side client for browser operations respecting RLS policies

**Migration Tooling Setup**
- Initialize Supabase CLI in project: supabase init
- Configure supabase/config.toml with project settings
- Create initial migration file: supabase migration new initial_schema
- Write SQL migrations for all tables, indexes, RLS policies, and constraints
- Use supabase db push to apply migrations to remote database
- Document migration workflow in README for future schema changes
- Version control all migration files in supabase/migrations directory

**Row Level Security Policies**
- Enable RLS on all tables by default
- Users table: users can SELECT/UPDATE their own records
- Events table: anyone can SELECT published events, only organizers can INSERT/UPDATE/DELETE their own events
- Tickets table: users can SELECT tickets matching their email/user_id, organizers can SELECT tickets for their events
- Transactions table: users can SELECT their own transactions, organizers can SELECT transactions for their event tickets
- Use Supabase auth.uid() function in policies to identify current user

**Database Indexes for Performance**
- events.date (B-tree) for chronological event browsing
- events.category (B-tree) for category filtering
- events.organizer_id (B-tree) for organizer dashboard queries
- events.status (B-tree) for published/draft filtering
- tickets.event_id (B-tree) for ticket lookup by event
- tickets.customer_email (B-tree) for ticket lookup by customer
- Composite index on tickets(event_id, status) for inventory calculations
- users.email automatically indexed via unique constraint

**Data Integrity Constraints**
- Foreign keys with appropriate ON DELETE actions: CASCADE for users->events, RESTRICT for events->tickets
- NOT NULL constraints on required fields: event title, date, customer email, etc.
- Unique constraints: users.email
- Check constraints: numeric fields >= 0, quantity > 0
- Enum types for controlled vocabularies: user role, event status, ticket status, transaction status
- Default values: timestamps default to now(), status fields default to initial state

## Visual Design
No visual assets provided.

## Existing Code to Leverage

**lib/db.ts - Current Database Operations Pattern**
- File exports CRUD functions for events and tickets (getAllEvents, getEventById, createEvent, updateEvent, deleteEvent)
- Similar function signatures should be maintained in new Supabase implementation for easier migration
- Replace file system operations with Supabase client calls
- Keep same function names and parameters to minimize breaking changes in API routes
- Pattern: initializeData() can be replaced with Supabase connection initialization

**lib/types.ts - Existing TypeScript Interfaces**
- Event interface defines current data structure with id, title, description, date, time, location, venue, price, totalTickets, availableTickets, image, category, createdAt
- Ticket interface defines id, eventId, customerName, customerEmail, quantity, totalPrice, purchaseDate, status
- Update these interfaces to match new database schema (add organizerId to Event, add userId to Ticket, remove availableTickets from Event)
- Add new interfaces: User, Transaction
- Maintain backward compatibility where possible during transition period

**app/api/events/route.ts - API Route Pattern**
- Uses NextRequest/NextResponse from Next.js
- GET endpoint calls getAllEvents() and returns JSON
- POST endpoint validates body, generates UUID with uuid library, calls createEvent()
- This pattern should be preserved but underlying db.ts functions will use Supabase
- Add authentication checks using Supabase auth before allowing event creation
- Add organizer_id from authenticated user to new events

**app/api/tickets/route.ts - Ticket Purchase Logic**
- GET endpoint filters tickets by email query parameter
- POST endpoint validates event exists, checks available tickets, creates ticket, updates event availableTickets
- Inventory check logic must be updated to use normalized calculation from tickets table
- Wrap ticket creation and inventory check in database transaction to prevent race conditions
- Add proper error handling for concurrent ticket purchases

**UUID Generation with uuid Package**
- Project already uses uuid v4 for ID generation in API routes
- Continue using uuid for client-side ID generation if needed
- Leverage PostgreSQL UUID generation (gen_random_uuid()) in database for server-generated IDs
- Supabase JavaScript client can handle UUID type automatically

## Out of Scope

- Data migration from existing JSON files (events.json, tickets.json) to database - schema creation only, no data import
- QR code generation table and fields - future feature
- Reviews and ratings table - future feature
- Separate categories table with relationships - using simple string field for now
- User favorites/bookmarks table - future feature
- User following/social features table - future feature
- Multi-owner event capabilities or role-based access within events - single owner only
- Complex transaction rollback strategies - app not in production yet
- Zero-downtime migration approaches - app not in production yet
- Full BitPay payment integration implementation - transactions table is placeholder only
- Real-time subscription features using Supabase Realtime - future enhancement
- Geospatial queries for location-based event search - future enhancement
- Full-text search implementation - future enhancement
