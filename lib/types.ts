// Database types generated from Supabase schema
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          role: 'organizer' | 'attendee'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          full_name?: string | null
          role?: 'organizer' | 'attendee'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          role?: 'organizer' | 'attendee'
          created_at?: string
          updated_at?: string
        }
      }
      events: {
        Row: {
          id: string
          title: string
          description: string | null
          date: string
          time: string
          location: string | null
          venue: string | null
          price: number
          total_tickets: number
          image: string | null
          category: string | null
          organizer_id: string
          status: 'draft' | 'published' | 'cancelled'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          date: string
          time: string
          location?: string | null
          venue?: string | null
          price: number
          total_tickets: number
          image?: string | null
          category?: string | null
          organizer_id: string
          status?: 'draft' | 'published' | 'cancelled'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          date?: string
          time?: string
          location?: string | null
          venue?: string | null
          price?: number
          total_tickets?: number
          image?: string | null
          category?: string | null
          organizer_id?: string
          status?: 'draft' | 'published' | 'cancelled'
          created_at?: string
          updated_at?: string
        }
      }
      tickets: {
        Row: {
          id: string
          event_id: string
          customer_name: string
          customer_email: string
          user_id: string | null
          quantity: number
          total_price: number
          status: 'confirmed' | 'cancelled' | 'checked_in'
          purchased_at: string
        }
        Insert: {
          id?: string
          event_id: string
          customer_name: string
          customer_email: string
          user_id?: string | null
          quantity: number
          total_price: number
          status?: 'confirmed' | 'cancelled' | 'checked_in'
          purchased_at?: string
        }
        Update: {
          id?: string
          event_id?: string
          customer_name?: string
          customer_email?: string
          user_id?: string | null
          quantity?: number
          total_price?: number
          status?: 'confirmed' | 'cancelled' | 'checked_in'
          purchased_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          ticket_id: string
          provider: 'bitpay' | null
          provider_invoice_id: string | null
          provider_status: string | null
          amount: number
          currency: string
          status: 'pending' | 'completed' | 'failed' | 'refunded'
          created_at: string
          updated_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          ticket_id: string
          provider?: 'bitpay' | null
          provider_invoice_id?: string | null
          provider_status?: string | null
          amount: number
          currency?: string
          status?: 'pending' | 'completed' | 'failed' | 'refunded'
          created_at?: string
          updated_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          ticket_id?: string
          provider?: 'bitpay' | null
          provider_invoice_id?: string | null
          provider_status?: string | null
          amount?: number
          currency?: string
          status?: 'pending' | 'completed' | 'failed' | 'refunded'
          created_at?: string
          updated_at?: string
          completed_at?: string | null
        }
      }
    }
    Views: {
      events_with_availability: {
        Row: {
          id: string
          title: string
          description: string | null
          date: string
          time: string
          location: string | null
          venue: string | null
          price: number
          total_tickets: number
          image: string | null
          category: string | null
          organizer_id: string
          status: 'draft' | 'published' | 'cancelled'
          created_at: string
          updated_at: string
          available_tickets: number
        }
      }
    }
    Functions: {
      get_available_tickets: {
        Args: {
          event_uuid: string
        }
        Returns: number
      }
    }
  }
}

// Application types for backward compatibility
export interface User {
  id: string
  email: string
  full_name: string | null
  role: 'organizer' | 'attendee'
  created_at: string
  updated_at: string
}

// Backward compatible Event interface with optional availableTickets for transition period
export interface Event {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  venue: string
  price: number
  totalTickets: number
  availableTickets?: number // Optional for backward compatibility during migration
  image: string
  category: string
  organizer_id: string
  status: 'draft' | 'published' | 'cancelled'
  createdAt: string
  updatedAt: string
}

export interface EventWithAvailability extends Event {
  availableTickets: number
}

export interface Ticket {
  id: string
  eventId: string
  customerName: string
  customerEmail: string
  userId?: string | null
  quantity: number
  totalPrice: number
  status: 'confirmed' | 'cancelled' | 'checked_in'
  purchaseDate: string
}

export interface Transaction {
  id: string
  ticket_id: string
  provider: 'bitpay' | null
  provider_invoice_id: string | null
  provider_status: string | null
  amount: number
  currency: string
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  created_at: string
  updated_at: string
  completed_at: string | null
}

export interface EventFormData {
  title: string
  description: string
  date: string
  time: string
  location: string
  venue: string
  price: number
  totalTickets: number
  category: string
}

// Helper type for database row transformations
export type DatabaseEvent = Database['public']['Tables']['events']['Row']
export type DatabaseTicket = Database['public']['Tables']['tickets']['Row']
export type DatabaseUser = Database['public']['Tables']['users']['Row']
export type DatabaseTransaction = Database['public']['Tables']['transactions']['Row']