import type { SupabaseClient } from '@supabase/supabase-js'

// Helper function to calculate available tickets for an event
export async function getAvailableTicketsCount(
  supabase: SupabaseClient,
  eventId: string
): Promise<number> {
  try {
    // Get event total tickets
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('total_tickets')
      .eq('id', eventId)
      .eq('status', 'published')
      .single()

    if (eventError || !event) {
      throw new Error('Event not found')
    }

    // Get sum of confirmed tickets
    const { data: ticketSum, error: ticketError } = await supabase
      .from('tickets')
      .select('quantity')
      .eq('event_id', eventId)
      .eq('status', 'confirmed')

    if (ticketError) {
      throw new Error('Failed to calculate ticket inventory')
    }

    const soldTickets = ticketSum?.reduce((sum: number, ticket: any) => sum + ticket.quantity, 0) || 0
    return Math.max(0, event.total_tickets - soldTickets)
  } catch (error) {
    console.error('Error calculating available tickets:', error)
    return 0
  }
}

// Helper function to format Supabase errors for client responses
export function formatSupabaseError(error: any): string {
  if (!error) return 'Unknown error occurred'
  
  if (error.code) {
    // Handle specific PostgreSQL error codes
    switch (error.code) {
      case '23505': // unique_violation
        return 'This record already exists'
      case '23503': // foreign_key_violation
        return 'Referenced record does not exist'
      case '23514': // check_violation
        return 'Invalid data provided'
      case '42501': // insufficient_privilege
        return 'Insufficient permissions'
      default:
        return error.message || 'Database error occurred'
    }
  }
  
  return error.message || 'Database error occurred'
}

// Helper to validate required environment variables
export function validateEnvironmentVariables() {
  const required = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ]

  const missing = required.filter(key => !process.env[key])
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }
}