-- Database Schema Design & Migration
-- Initial schema for ticket site application
-- Created: 2025-11-03

-- Enable UUID extension for primary keys
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE user_role AS ENUM ('organizer', 'attendee');
CREATE TYPE event_status AS ENUM ('draft', 'published', 'cancelled');
CREATE TYPE ticket_status AS ENUM ('confirmed', 'cancelled', 'checked_in');
CREATE TYPE payment_provider AS ENUM ('bitpay');
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed', 'refunded');

-- Create function for updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Users table for authentication and organizer profiles
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    role user_role NOT NULL DEFAULT 'attendee',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index on email for authentication lookups
CREATE INDEX idx_users_email ON users(email);

-- Create trigger for updated_at auto-update
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Events table for event listings
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    time TIME NOT NULL,
    location TEXT,
    venue TEXT,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    total_tickets INTEGER NOT NULL CHECK (total_tickets > 0),
    image TEXT, -- URL to Supabase Storage
    category TEXT,
    organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status event_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for events table
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_events_organizer_id ON events(organizer_id);
CREATE INDEX idx_events_status ON events(status);

-- Create trigger for updated_at auto-update
CREATE TRIGGER update_events_updated_at
    BEFORE UPDATE ON events
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Tickets table for ticket purchases
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE RESTRICT,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    total_price NUMERIC(10,2) NOT NULL CHECK (total_price >= 0),
    status ticket_status NOT NULL DEFAULT 'confirmed',
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for tickets table
CREATE INDEX idx_tickets_event_id ON tickets(event_id);
CREATE INDEX idx_tickets_customer_email ON tickets(customer_email);
CREATE INDEX idx_tickets_event_id_status ON tickets(event_id, status);

-- Transactions table (placeholder for BitPay integration)
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES tickets(id),
    provider payment_provider,
    provider_invoice_id TEXT,
    provider_status TEXT,
    amount NUMERIC(10,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    status transaction_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- Add comment to transactions table
COMMENT ON TABLE transactions IS 'Placeholder table - full implementation in BitPay integration feature';

-- Create trigger for updated_at auto-update
CREATE TRIGGER update_transactions_updated_at
    BEFORE UPDATE ON transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate available tickets for an event
CREATE OR REPLACE FUNCTION get_available_tickets(event_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    total_tickets_count INTEGER;
    sold_tickets_count INTEGER;
BEGIN
    -- Get total tickets for the event
    SELECT total_tickets INTO total_tickets_count
    FROM events
    WHERE id = event_uuid AND status = 'published';
    
    -- If event not found or not published, return 0
    IF total_tickets_count IS NULL THEN
        RETURN 0;
    END IF;
    
    -- Get sum of confirmed tickets
    SELECT COALESCE(SUM(quantity), 0) INTO sold_tickets_count
    FROM tickets
    WHERE event_id = event_uuid AND status = 'confirmed';
    
    -- Return available tickets (cannot be negative)
    RETURN GREATEST(0, total_tickets_count - sold_tickets_count);
END;
$$ LANGUAGE plpgsql STABLE;

-- Create view for events with availability calculation
CREATE VIEW events_with_availability AS
SELECT 
    e.*,
    get_available_tickets(e.id) as available_tickets
FROM events e;

-- Add comment to the view
COMMENT ON VIEW events_with_availability IS 'Events with calculated available tickets for efficient queries';

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "users_select_own" ON users
    FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "users_update_own" ON users
    FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "users_select_public_profiles" ON users
    FOR SELECT
    USING (role = 'organizer');

-- RLS Policies for events table
CREATE POLICY "events_select_published" ON events
    FOR SELECT
    USING (status = 'published');

CREATE POLICY "events_select_own" ON events
    FOR SELECT
    USING (auth.uid() = organizer_id);

CREATE POLICY "events_insert_authenticated" ON events
    FOR INSERT
    WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "events_update_own" ON events
    FOR UPDATE
    USING (auth.uid() = organizer_id);

CREATE POLICY "events_delete_own" ON events
    FOR DELETE
    USING (auth.uid() = organizer_id);

-- RLS Policies for tickets table
CREATE POLICY "tickets_select_own" ON tickets
    FOR SELECT
    USING (
        auth.uid() = user_id 
        OR customer_email = auth.email()
    );

CREATE POLICY "tickets_select_organizer" ON tickets
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM events 
            WHERE events.id = tickets.event_id 
            AND events.organizer_id = auth.uid()
        )
    );

CREATE POLICY "tickets_insert_guest" ON tickets
    FOR INSERT
    WITH CHECK (true); -- Allow guest purchases

-- RLS Policies for transactions table
CREATE POLICY "transactions_select_own" ON transactions
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM tickets 
            WHERE tickets.id = transactions.ticket_id 
            AND (tickets.user_id = auth.uid() OR tickets.customer_email = auth.email())
        )
    );

CREATE POLICY "transactions_select_organizer" ON transactions
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM tickets 
            JOIN events ON events.id = tickets.event_id 
            WHERE tickets.id = transactions.ticket_id 
            AND events.organizer_id = auth.uid()
        )
    );

CREATE POLICY "transactions_insert_system" ON transactions
    FOR INSERT
    WITH CHECK (auth.role() = 'service_role'); -- Only service role can insert (webhook handling)