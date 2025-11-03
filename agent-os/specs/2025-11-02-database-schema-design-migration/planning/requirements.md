# Spec Requirements: Database Schema Design & Migration

## Initial Description
Design comprehensive PostgreSQL schema for events, users, tickets, and transactions; implement Supabase connection and migration from JSON file storage to database with data preservation.

## Requirements Discussion

### First Round Questions

**Q1: Event Ownership & Multi-Tenancy**
I assume you want event organizers to have ownership control over their events (only they can edit/delete their events). Should we implement a simple single owner per event, or do you anticipate needing multi-owner events or multiple roles within events (e.g., co-organizers, moderators) in the future?

**Answer:** Implement a simple single owner for events. Only the owner can edit/delete their events. Anyone can be an event owner (create events). May implement multi-owner or multiple roles within events in the future, but NOT now.

**Q2: Ticket-to-Event Relationship & Inventory Management**
For ticket inventory, I'm thinking we should use a normalized approach where we calculate available tickets from the ticket records rather than maintaining a separate availableTickets field (which can drift out of sync). Should we use this calculated approach, or would you prefer the denormalized field for performance reasons?

**Answer:** Use the normalized approach (calculate available tickets from ticket records rather than denormalized field).

**Q3: Transaction & Payment Tracking**
I assume we should include a transactions table to track payment status, BitPay invoice IDs, and payment confirmations. Should we create this table now as part of the schema, or defer it until the BitPay integration work?

**Answer:** Will create the transactions table when working on that feature. Keep it simple with a placeholder for now.

**Q4: Schema Additions for Future Features**
Looking at the roadmap, I see features like QR codes, reviews, categories, and favorites coming later. Should we design tables for these now to avoid future schema changes, or add them when those features are built?

**Answer:** Will add those tables (QR codes, reviews, categories, etc.) when those features are worked on. Don't add them now.

**Q5: Data Migration Strategy**
For the migration from JSON files, I'm assuming we should create migration scripts that read events.json and tickets.json and insert them into the new schema while preserving IDs and relationships. Should we also implement a fallback to read from JSON if database is unavailable, or fully commit to database-only?

**Answer:** For the migration, just need to create the tables but don't worry about migrating existing data. This is more about setting up the pipeline for future migrations.

**Q6: Migration Safety, Rollback, Zero Downtime**
Since the app is in development, I assume we don't need complex rollback strategies or zero-downtime migration approaches. Should we focus on simple, straightforward schema creation for now?

**Answer:** Don't worry about these since the app is not live yet.

### Existing Code to Reference

**Current Data Structure:**
The project currently uses JSON file storage located at:
- `/data/events.json` - Contains event data
- `/data/tickets.json` - Contains ticket purchase data

**Current Event Schema (from events.json):**
```json
{
  "id": "string",
  "title": "string",
  "description": "string",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "location": "string",
  "venue": "string",
  "price": "number",
  "totalTickets": "number",
  "availableTickets": "number",
  "image": "url",
  "category": "string",
  "createdAt": "ISO timestamp"
}
```

**Current Ticket Schema (from tickets.json):**
```json
{
  "id": "uuid",
  "eventId": "string (references event.id)",
  "customerName": "string",
  "customerEmail": "string",
  "quantity": "number",
  "totalPrice": "number",
  "purchaseDate": "ISO timestamp",
  "status": "string (confirmed)"
}
```

No similar existing database features were identified as this is the initial database implementation.

### Follow-up Questions
None required - all requirements are clear.

## Visual Assets

### Files Provided:
No visual files found.

### Visual Insights:
No visual assets provided.

## Requirements Summary

### Functional Requirements

**Core Tables to Implement:**
1. **Users Table** - For authentication and organizer profiles
   - User identification (id, email)
   - Authentication fields (password hash via Supabase Auth)
   - Profile information (name, created_at)
   - Role information (to identify organizers vs attendees)

2. **Events Table** - For event listings
   - Event details (title, description, date, time, location, venue)
   - Pricing and capacity (price, total_tickets)
   - Media (image URL)
   - Categorization (category)
   - Ownership (organizer_id - foreign key to users)
   - Status (draft, published, cancelled)
   - Timestamps (created_at, updated_at)

3. **Tickets Table** - For ticket purchases
   - Ticket identification (id as UUID)
   - Event relationship (event_id - foreign key to events)
   - Customer information (customer_name, customer_email, user_id for registered users)
   - Purchase details (quantity, total_price)
   - Status (confirmed, cancelled, checked_in)
   - Timestamps (purchase_date)

4. **Transactions Table (Placeholder)** - For future payment tracking
   - Basic structure defined but not fully implemented
   - Will be completed during BitPay integration feature

**Data Model Decisions:**
- Single owner per event (organizer_id on events table)
- Normalized inventory management (calculate available tickets from tickets table)
- No denormalized availableTickets field
- No multi-owner or role-based event access (future enhancement)

**Migration Approach:**
- Create fresh schema in Supabase PostgreSQL
- No data migration from existing JSON files required
- Set up migration pipeline/tooling for future schema changes
- Focus on schema design and table creation

### Reusability Opportunities
None identified - this is the foundational database implementation.

### Scope Boundaries

**In Scope:**
- PostgreSQL schema design for core tables (users, events, tickets)
- Supabase database connection configuration
- Database migration tooling setup
- Basic transaction table placeholder structure
- Row Level Security (RLS) policies for data access control
- Foreign key constraints and indexes
- Schema documentation

**Out of Scope:**
- Data migration from existing JSON files (not needed)
- QR codes table (future feature)
- Reviews/ratings table (future feature)
- Categories table as separate entity (using simple string field for now)
- Favorites/bookmarks table (future feature)
- User following table (future feature)
- Complex rollback strategies (app not in production)
- Zero-downtime migration approaches (app not in production)
- Multi-owner event capabilities (future enhancement)
- Payment transaction tracking beyond basic placeholder (BitPay integration feature)

### Technical Considerations

**Technology Stack:**
- Database: Supabase (PostgreSQL)
- ORM/Query: Supabase JavaScript Client
- Framework: Next.js 14 with TypeScript
- Authentication: Supabase Auth
- Storage: Supabase Storage (for event images)

**Database Design Principles:**
- Leverage Supabase Row Level Security (RLS) for authorization
- Use PostgreSQL native types (UUID, TIMESTAMP, etc.)
- Implement proper foreign key constraints
- Create indexes for common query patterns (event date, category, organizer)
- Use Supabase migration tooling for version control

**Integration Points:**
- Supabase Auth for user management
- Next.js API routes will interface with database
- Future BitPay webhook handling will update transactions table
- Event images stored in Supabase Storage (URL references in events table)

**Data Integrity:**
- Foreign key constraints (tickets.event_id -> events.id, events.organizer_id -> users.id)
- Check constraints (price >= 0, total_tickets > 0, quantity > 0)
- NOT NULL constraints on required fields
- Unique constraints where appropriate (user email)

**Performance Considerations:**
- Index on events.date for chronological queries
- Index on events.category for filtering
- Index on events.organizer_id for organizer dashboard queries
- Index on tickets.event_id for inventory calculations
- Consider composite index on (event_id, status) for tickets

**Security Considerations:**
- RLS policies to ensure users can only modify their own events
- RLS policies to ensure users can only view their own ticket purchases
- Public read access to published events
- Prevent deletion of events with existing ticket purchases (or handle cascading appropriately)
