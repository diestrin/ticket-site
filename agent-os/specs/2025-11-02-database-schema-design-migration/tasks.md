# Task Breakdown: Database Schema Design & Migration

## Overview
Total Tasks: 6 Task Groups (34 sub-tasks)

This implementation establishes a PostgreSQL database foundation using Supabase, replacing the current JSON file storage system with a scalable, secure database solution.

## Task List

### Environment & Project Setup

#### Task Group 1: Supabase Project Configuration
**Dependencies:** None

- [x] 1.0 Complete Supabase environment setup
  - [x] 1.1 Create new Supabase project via dashboard
    - Set up PostgreSQL database instance
    - Note project URL and API keys
    - Configure project settings (region, plan)
  - [x] 1.2 Install required dependencies
    - Install @supabase/supabase-js: `yarn add @supabase/supabase-js`
    - Install Supabase CLI: `yarn add supabase --save-dev`
    - Verify installation: `npx supabase --version`
  - [x] 1.3 Configure environment variables
    - Create/update `.env.local` with NEXT_PUBLIC_SUPABASE_URL
    - Add NEXT_PUBLIC_SUPABASE_ANON_KEY (public anonymous key)
    - Add SUPABASE_SERVICE_ROLE_KEY (server-side operations)
    - Add `.env.local` to .gitignore if not already present
    - Create `.env.example` template for team reference
  - [x] 1.4 Initialize Supabase CLI in project
    - Run: `npx supabase init`
    - Review generated `supabase/config.toml`
    - Link to remote project: `npx supabase link --project-ref [your-project-ref]`
    - Verify connection: `npx supabase status`

**Acceptance Criteria:**
- Supabase project is created and accessible
- All dependencies installed successfully
- Environment variables configured and loading correctly
- Supabase CLI initialized and linked to remote project

---

### Database Client Configuration

#### Task Group 2: Supabase Client Setup
**Dependencies:** Task Group 1

- [x] 2.0 Complete database client configuration
  - [x] 2.1 Create client-side Supabase client
    - Create file: `/lib/supabase/client.ts`
    - Initialize Supabase client with `createClient()`
    - Use NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
    - Export singleton instance for browser usage
    - Add TypeScript types for proper type inference
  - [x] 2.2 Create server-side Supabase client
    - Create file: `/lib/supabase/server.ts`
    - Initialize server client with service role key
    - Configure for API route usage (bypasses RLS when needed)
    - Add proper error handling and logging
    - Export factory function for server-side operations
  - [x] 2.3 Create utility functions for database operations
    - Create file: `/lib/supabase/utils.ts`
    - Add helper for available tickets calculation
    - Add helper for error formatting
    - Add type guards for database responses
    - Export utility functions for reuse across app
  - [x] 2.4 Update TypeScript configuration
    - Ensure strict mode enabled in tsconfig.json
    - Add path alias for @/lib/supabase if needed
    - Configure module resolution for proper imports

**Acceptance Criteria:**
- Client-side Supabase client properly initialized
- Server-side client configured with service role key
- Utility functions created and type-safe
- No TypeScript compilation errors

---

### Database Schema & Migration Scripts

#### Task Group 3: Core Schema Implementation
**Dependencies:** Task Group 2

- [x] 3.0 Complete database schema creation
  - [x] 3.1 Create initial migration file
    - Run: `npx supabase migration new initial_schema`
    - Note generated migration file path in `supabase/migrations/`
    - Add migration header comments with description
  - [x] 3.2 Write users table schema
    - Create users table with UUID primary key (id)
    - Add fields: email (text, unique, not null), full_name (text), role (enum: 'organizer', 'attendee')
    - Add timestamps: created_at (timestamptz, default now()), updated_at (timestamptz, default now())
    - Create enum type for user roles
    - Add unique constraint on email
    - Create index on email for authentication lookups
    - Add trigger for updated_at auto-update
  - [x] 3.3 Write events table schema
    - Create events table with UUID primary key (id, default gen_random_uuid())
    - Add event fields: title (text, not null), description (text), date (date, not null), time (time, not null)
    - Add location fields: location (text), venue (text)
    - Add pricing fields: price (numeric(10,2), not null), total_tickets (integer, not null)
    - Add media field: image (text) for Supabase Storage URL
    - Add categorization: category (text)
    - Add ownership: organizer_id (uuid, foreign key to users.id, ON DELETE CASCADE)
    - Add status (enum: 'draft', 'published', 'cancelled', default 'draft')
    - Add timestamps: created_at (timestamptz, default now()), updated_at (timestamptz, default now())
    - Create enum type for event status
    - Add check constraints: price >= 0, total_tickets > 0
    - Add foreign key constraint for organizer_id
    - Add trigger for updated_at auto-update
  - [x] 3.4 Write tickets table schema
    - Create tickets table with UUID primary key (id, default gen_random_uuid())
    - Add foreign key: event_id (uuid, references events.id, ON DELETE RESTRICT, not null)
    - Add customer fields: customer_name (text, not null), customer_email (text, not null)
    - Add optional user link: user_id (uuid, references users.id, ON DELETE SET NULL)
    - Add purchase fields: quantity (integer, not null), total_price (numeric(10,2), not null)
    - Add status (enum: 'confirmed', 'cancelled', 'checked_in', default 'confirmed')
    - Add timestamp: purchased_at (timestamptz, default now())
    - Create enum type for ticket status
    - Add check constraints: quantity > 0, total_price >= 0
    - Add foreign key constraints for event_id and user_id
  - [x] 3.5 Write transactions table placeholder
    - Create transactions table with UUID primary key (id, default gen_random_uuid())
    - Add foreign key: ticket_id (uuid, references tickets.id, not null)
    - Add payment fields: provider (enum: 'bitpay'), provider_invoice_id (text), provider_status (text)
    - Add amount fields: amount (numeric(10,2), not null), currency (text, default 'USD')
    - Add status (enum: 'pending', 'completed', 'failed', 'refunded', default 'pending')
    - Add timestamps: created_at (timestamptz, default now()), updated_at (timestamptz, default now()), completed_at (timestamptz)
    - Create enum types for provider and transaction status
    - Add foreign key constraint for ticket_id
    - Add trigger for updated_at auto-update
    - Add comment: 'Placeholder table - full implementation in BitPay integration feature'
  - [x] 3.6 Create database indexes
    - Add index on events.date for chronological browsing
    - Add index on events.category for category filtering
    - Add index on events.organizer_id for organizer dashboard
    - Add index on events.status for published/draft filtering
    - Add index on tickets.event_id for ticket lookup by event
    - Add index on tickets.customer_email for ticket lookup by customer
    - Add composite index on tickets(event_id, status) for inventory calculations
    - Note: users.email already indexed via unique constraint
  - [x] 3.7 Create available tickets calculation function
    - Create PostgreSQL function: get_available_tickets(event_uuid)
    - Function logic: SELECT total_tickets - COALESCE(SUM(quantity), 0) FROM tickets WHERE event_id = event_uuid AND status = 'confirmed'
    - Return type: integer
    - Mark function as STABLE for query optimization
    - Add function documentation comments
  - [x] 3.8 Create database view for event inventory
    - Create view: events_with_availability
    - Join events with calculated available tickets
    - Include all event fields plus available_tickets calculated field
    - Optimize for common event listing queries
    - Add view documentation comments

**Acceptance Criteria:**
- Migration file created with all table schemas
- All enum types defined and used correctly
- Foreign key relationships properly configured
- Check constraints enforce data integrity rules
- Indexes created for performance optimization
- Available tickets function returns correct calculations
- Events inventory view provides accurate data

---

### Row Level Security Policies

#### Task Group 4: RLS Policy Implementation
**Dependencies:** Task Group 3

- [x] 4.0 Complete RLS policy configuration
  - [x] 4.1 Enable RLS on all tables
    - Enable RLS on users table: `ALTER TABLE users ENABLE ROW LEVEL SECURITY;`
    - Enable RLS on events table: `ALTER TABLE events ENABLE ROW LEVEL SECURITY;`
    - Enable RLS on tickets table: `ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;`
    - Enable RLS on transactions table: `ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;`
    - Add to migration file created in Task 3.1
  - [x] 4.2 Create users table RLS policies
    - Policy: users_select_own - Users can SELECT their own record (auth.uid() = id)
    - Policy: users_update_own - Users can UPDATE their own record (auth.uid() = id)
    - Policy: users_select_public_profiles - Authenticated users can SELECT organizer profiles (role = 'organizer')
    - Add policies to migration file
    - Test policy logic with example queries
  - [x] 4.3 Create events table RLS policies
    - Policy: events_select_published - Anyone can SELECT published events (status = 'published')
    - Policy: events_select_own - Organizers can SELECT their own events regardless of status (auth.uid() = organizer_id)
    - Policy: events_insert_authenticated - Authenticated users can INSERT events (auth.uid() = organizer_id)
    - Policy: events_update_own - Organizers can UPDATE their own events (auth.uid() = organizer_id)
    - Policy: events_delete_own - Organizers can DELETE their own events (auth.uid() = organizer_id)
    - Add policies to migration file
    - Consider edge cases (e.g., draft event visibility)
  - [x] 4.4 Create tickets table RLS policies
    - Policy: tickets_select_own - Users can SELECT tickets matching their email or user_id
    - Policy: tickets_select_organizer - Organizers can SELECT tickets for their events (via JOIN)
    - Policy: tickets_insert_guest - Anyone can INSERT tickets (guest purchase flow)
    - Add policies to migration file
    - Ensure guest purchases work without authentication
  - [x] 4.5 Create transactions table RLS policies
    - Policy: transactions_select_own - Users can SELECT their own transactions (via ticket JOIN)
    - Policy: transactions_select_organizer - Organizers can SELECT transactions for their event tickets (via JOIN)
    - Policy: transactions_insert_system - Only service role can INSERT (webhook handling)
    - Add policies to migration file
    - Document service role requirement for payment webhooks
  - [x] 4.6 Test RLS policies
    - Write test queries simulating authenticated user context
    - Write test queries simulating anonymous user context
    - Write test queries simulating organizer access to own events
    - Write test queries simulating organizer access to event tickets
    - Verify policies prevent unauthorized access
    - Document test scenarios for future reference

**Acceptance Criteria:**
- RLS enabled on all tables
- All policies added to migration file
- Policies allow legitimate access patterns
- Policies block unauthorized access attempts
- Test queries validate policy behavior
- Service role bypass documented for admin operations

---

### Migration Deployment & Validation

#### Task Group 5: Migration Execution
**Dependencies:** Task Group 4

- [x] 5.0 Complete migration deployment
  - [x] 5.1 Review complete migration file
    - Read entire migration SQL file line by line
    - Verify all CREATE TABLE statements are correct
    - Verify all enum types are defined before use
    - Verify foreign key constraints reference correct tables/columns
    - Verify RLS policies use correct syntax and logic
    - Check for any syntax errors or typos
  - [x] 5.2 Test migration locally (optional)
    - Run: `npx supabase start` to start local Supabase instance
    - Run: `npx supabase db reset` to apply migration locally
    - Inspect local database schema with: `npx supabase db diff`
    - Test basic CRUD operations against local database
    - Stop local instance: `npx supabase stop`
  - [x] 5.3 Push migration to remote database
    - Run: `npx supabase db push`
    - Monitor output for errors or warnings
    - Verify migration applied successfully
    - Check Supabase dashboard for new tables
  - [x] 5.4 Validate database schema in Supabase dashboard
    - Navigate to Table Editor in Supabase dashboard
    - Verify all tables exist (users, events, tickets, transactions)
    - Verify all columns have correct types and constraints
    - Verify foreign key relationships display correctly
    - Check indexes are created on expected columns
  - [x] 5.5 Test RLS policies via Supabase SQL editor
    - Run test queries as authenticated user
    - Run test queries as anonymous user
    - Verify RLS policies enforce expected access control
    - Test available tickets function with sample data
    - Test events_with_availability view
  - [x] 5.6 Document migration process
    - Create/update: `/supabase/README.md`
    - Document how to run migrations: `npx supabase db push`
    - Document how to create new migrations: `npx supabase migration new [name]`
    - Document how to test locally: `npx supabase start` and `npx supabase db reset`
    - Document RLS policy testing approach
    - Add troubleshooting tips for common issues

**Acceptance Criteria:**
- Migration file reviewed and error-free
- Migration successfully applied to remote database
- All tables, indexes, and constraints created correctly
- RLS policies functioning as expected
- Database functions and views working properly
- Migration process documented in README

---

### Code Integration & Type Updates

#### Task Group 6: Application Code Updates
**Dependencies:** Task Group 5

- [x] 6.0 Complete application code integration
  - [x] 6.1 Update TypeScript type definitions
    - File: `/lib/types.ts`
    - Add User interface with id, email, full_name, role, created_at, updated_at
    - Update Event interface: add organizer_id (string), status ('draft' | 'published' | 'cancelled'), remove availableTickets
    - Update Ticket interface: add user_id (string | null), status ('confirmed' | 'cancelled' | 'checked_in')
    - Add Transaction interface with id, ticket_id, provider, provider_invoice_id, provider_status, amount, currency, status, timestamps
    - Add EventWithAvailability interface extending Event with available_tickets (number)
    - Export all database types for use across application
  - [x] 6.2 Update database operations in lib/db.ts
    - Replace file system operations with Supabase client calls
    - Update getAllEvents() to query from events table with available tickets calculation
    - Update getEventById() to fetch single event from database
    - Update createEvent() to insert into events table with organizer_id from auth
    - Update updateEvent() to update events table with RLS enforcement
    - Update deleteEvent() to delete from events table with RLS enforcement
    - Add getAllTickets() to query tickets table
    - Add getTicketsByEmail() to filter tickets by customer email
    - Add createTicket() to insert ticket with inventory validation
    - Implement transaction wrapper for ticket purchase (check inventory + create ticket atomically)
    - Remove initializeData() function (no longer needed)
    - Add proper error handling for database operations
    - Export all database functions with TypeScript types
  - [x] 6.3 Update API route: /app/api/events/route.ts
    - Import server-side Supabase client from /lib/supabase/server.ts
    - GET handler: call getAllEvents() with Supabase client
    - POST handler: extract user from Supabase auth, add organizer_id to event data
    - Add authentication check before allowing event creation
    - Update error handling for database errors
    - Ensure response format remains consistent for frontend compatibility
  - [x] 6.4 Update API route: /app/api/events/[id]/route.ts
    - Import server-side Supabase client
    - GET handler: call getEventById() with Supabase client
    - PUT handler: verify user is organizer before allowing update
    - DELETE handler: verify user is organizer before allowing deletion
    - Add proper authorization error responses (403 Forbidden)
    - Handle foreign key constraint errors when deleting events with tickets
  - [x] 6.5 Update API route: /app/api/tickets/route.ts
    - Import server-side Supabase client
    - GET handler: call getTicketsByEmail() with email query parameter
    - POST handler: implement atomic ticket purchase flow
      - Begin database transaction
      - Check available tickets using get_available_tickets() function
      - Return 400 error if insufficient tickets
      - Insert ticket record
      - Commit transaction
    - Add error handling for race conditions (concurrent purchases)
    - Add error handling for database transaction failures
  - [x] 6.6 Write 2-8 focused integration tests
    - Test database connection and authentication
    - Test event creation with organizer_id assignment
    - Test ticket purchase with inventory validation
    - Test RLS policy enforcement (users can only modify their own events)
    - Test available tickets calculation accuracy
    - Test concurrent ticket purchase handling
    - Limit to 2-8 highly focused tests covering critical workflows
    - Tests should use test database or local Supabase instance
  - [x] 6.7 Run integration tests and verify
    - Execute test suite for database integration
    - Verify all 2-8 tests pass
    - Fix any failing tests
    - Do NOT run entire application test suite at this stage
    - Document test setup in test file comments

**Acceptance Criteria:**
- TypeScript types updated to match database schema
- lib/db.ts functions use Supabase client instead of file operations
- All API routes updated to use database operations
- Authentication and authorization properly enforced in API routes
- Atomic ticket purchase prevents overselling
- 2-8 integration tests written and passing
- API response format remains backward compatible

---

## Execution Order

Recommended implementation sequence:

1. **Environment & Project Setup** (Task Group 1) - Set up Supabase project, install dependencies, configure environment variables
2. **Database Client Configuration** (Task Group 2) - Create client/server Supabase clients and utilities
3. **Database Schema & Migration Scripts** (Task Group 3) - Design and write complete database schema with all tables, indexes, and functions
4. **Row Level Security Policies** (Task Group 4) - Implement comprehensive RLS policies for data access control
5. **Migration Deployment & Validation** (Task Group 5) - Deploy migration to Supabase and validate schema
6. **Code Integration & Type Updates** (Task Group 6) - Update application code to use database instead of JSON files

## Important Notes

### Testing Philosophy
- Each task group includes focused testing of critical functionality
- Task Group 6 writes 2-8 integration tests covering database operations
- Tests verify database connection, CRUD operations, RLS policies, and inventory management
- Full application test suite runs separately after all features complete

### Migration Best Practices
- All schema changes version controlled in `supabase/migrations/` directory
- Single migration file for initial schema keeps related changes together
- Future schema changes should create new migration files with descriptive names
- Always test migrations locally before pushing to production
- Document breaking changes in migration comments

### Data Integrity
- Foreign key constraints enforce referential integrity
- Check constraints validate data at database level
- Enum types restrict values to valid options
- ON DELETE CASCADE for users->events (deleting user deletes their events)
- ON DELETE RESTRICT for events->tickets (cannot delete event with tickets)

### Normalized Inventory Management
- No availableTickets field in events table (normalized approach)
- Available tickets calculated from tickets table sum
- get_available_tickets() function provides reusable calculation
- events_with_availability view pre-joins for efficient queries
- Atomic transactions prevent race conditions during ticket purchases

### Security Considerations
- RLS policies enabled on all tables by default
- Service role key only used server-side in API routes
- Anonymous key safe for client-side operations (respects RLS)
- Guest ticket purchases work without authentication
- Organizers can only modify their own events (enforced by RLS)

### Future Extensibility
- Transactions table placeholder ready for BitPay integration
- User role field supports future attendee-specific features
- Event status supports draft/published workflow
- Ticket status supports check-in functionality
- Schema designed for easy addition of QR codes, reviews, categories tables