# Supabase Database Setup

This document explains how to set up and manage the database for the ticket site application.

## Initial Setup

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new account or log in
2. Create a new project
3. Choose a region close to your users
4. Wait for the project to be provisioned (usually 1-2 minutes)

### 2. Get Project Credentials

1. Go to your project dashboard
2. Navigate to Settings > API
3. Copy the following values:
   - **Project URL** (e.g., `https://abc123.supabase.co`)
   - **Anon/Public Key** (starts with `eyJ...`)
   - **Service Role Key** (starts with `eyJ...`, keep this secret!)

### 3. Configure Environment Variables

1. Update `.env.local` with your project credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   ```

### 4. Link Local Project to Remote

1. Install Supabase CLI dependencies: `yarn install`
2. Link to your remote project:
   ```bash
   npx supabase link --project-ref your-project-ref
   ```
   You can find your project ref in the project URL or dashboard

## Running Migrations

### Deploy Initial Schema

To apply the database schema to your Supabase project:

```bash
npx supabase db push
```

This will:
- Create all tables (users, events, tickets, transactions)
- Set up Row Level Security policies
- Create indexes for performance
- Add the available tickets calculation function
- Create the events_with_availability view

### Create New Migrations

For future schema changes:

```bash
npx supabase migration new migration_name
```

Then edit the generated SQL file and push with:

```bash
npx supabase db push
```

### Local Development (Optional)

To test migrations locally before pushing:

```bash
# Start local Supabase
npx supabase start

# Apply migrations locally
npx supabase db reset

# Test your changes
# ... run your application against local database

# Stop local instance
npx supabase stop
```

## Database Schema Overview

### Tables

- **users**: User authentication and profiles
- **events**: Event listings with organizer ownership
- **tickets**: Ticket purchases linked to events
- **transactions**: Payment tracking (placeholder for BitPay integration)

### Key Features

- **Row Level Security (RLS)**: Ensures users can only access their own data
- **Normalized Inventory**: Available tickets calculated from ticket records
- **Audit Trails**: Automatic timestamps on all tables
- **Data Integrity**: Foreign keys and check constraints

### Available Tickets Calculation

Instead of storing `availableTickets` as a field, tickets are calculated using:

```sql
SELECT get_available_tickets('event-uuid');
```

Or use the `events_with_availability` view for efficient queries:

```sql
SELECT * FROM events_with_availability WHERE status = 'published';
```

## Testing RLS Policies

Use the test queries in `test_rls_policies.sql` to verify security policies work correctly:

1. Open Supabase dashboard > SQL Editor
2. Copy test queries from the file
3. Run queries with different auth contexts
4. Verify expected access control behavior

## Troubleshooting

### Common Issues

1. **"relation does not exist" errors**
   - Run `npx supabase db push` to apply migrations
   - Check that you're connected to the right project

2. **"insufficient_privilege" errors**
   - Verify RLS policies allow the operation
   - Check if you're using the correct auth context

3. **Migration conflicts**
   - Use `npx supabase db diff` to see schema differences
   - Create new migration files for incremental changes

4. **Environment variable errors**
   - Verify all required env vars are set in `.env.local`
   - Restart your development server after env changes

### Getting Help

- Check the [Supabase Documentation](https://supabase.com/docs)
- Review RLS policy examples in the docs
- Use the Supabase community forum for complex issues

## Security Notes

- **Never commit** `.env.local` to version control
- **Service role key** should only be used server-side
- **RLS policies** are your primary security mechanism
- **Test thoroughly** before deploying to production