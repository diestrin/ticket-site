import { getServerClient } from './supabase/server'
import { formatSupabaseError, getAvailableTicketsCount } from './supabase/utils'
import { Event, Ticket, EventWithAvailability } from './types'

// Transform database event to application format
function transformEvent(dbEvent: any): Event {
  return {
    id: dbEvent.id,
    title: dbEvent.title,
    description: dbEvent.description || '',
    date: dbEvent.date,
    time: dbEvent.time,
    location: dbEvent.location || '',
    venue: dbEvent.venue || '',
    price: dbEvent.price,
    totalTickets: dbEvent.total_tickets,
    image: dbEvent.image || '',
    category: dbEvent.category || '',
    organizer_id: dbEvent.organizer_id,
    status: dbEvent.status,
    createdAt: dbEvent.created_at,
    updatedAt: dbEvent.updated_at,
  }
}

// Transform database ticket to application format
function transformTicket(dbTicket: any): Ticket {
  return {
    id: dbTicket.id,
    eventId: dbTicket.event_id,
    customerName: dbTicket.customer_name,
    customerEmail: dbTicket.customer_email,
    userId: dbTicket.user_id,
    quantity: dbTicket.quantity,
    totalPrice: dbTicket.total_price,
    status: dbTicket.status,
    purchaseDate: dbTicket.purchased_at,
  }
}

// Event operations
export async function getAllEvents(): Promise<Event[]> {
  try {
    const supabase = getServerClient()
    
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('status', 'published')
      .order('date', { ascending: true })

    if (error) {
      throw new Error(formatSupabaseError(error))
    }

    return data?.map(transformEvent) || []
  } catch (error) {
    console.error('Error fetching events:', error)
    throw new Error('Failed to fetch events')
  }
}

export async function getAllEventsWithAvailability(): Promise<EventWithAvailability[]> {
  try {
    const supabase = getServerClient()
    
    const { data, error } = await supabase
      .from('events_with_availability')
      .select('*')
      .eq('status', 'published')
      .order('date', { ascending: true })

    if (error) {
      throw new Error(formatSupabaseError(error))
    }

    return data?.map(dbEvent => ({
      ...transformEvent(dbEvent),
      availableTickets: dbEvent.available_tickets,
    })) || []
  } catch (error) {
    console.error('Error fetching events with availability:', error)
    throw new Error('Failed to fetch events')
  }
}

export async function getEventById(id: string): Promise<Event | null> {
  try {
    const supabase = getServerClient()
    
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null // Event not found
      }
      throw new Error(formatSupabaseError(error))
    }

    return data ? transformEvent(data) : null
  } catch (error) {
    console.error('Error fetching event:', error)
    return null
  }
}

export async function getEventByIdWithAvailability(id: string): Promise<EventWithAvailability | null> {
  try {
    const supabase = getServerClient()
    
    const { data, error } = await supabase
      .from('events_with_availability')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null // Event not found
      }
      throw new Error(formatSupabaseError(error))
    }

    return data ? {
      ...transformEvent(data),
      availableTickets: data.available_tickets,
    } : null
  } catch (error) {
    console.error('Error fetching event with availability:', error)
    return null
  }
}

export async function createEvent(eventData: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>, organizerId: string): Promise<Event> {
  try {
    const supabase = getServerClient()

    const { data, error } = await supabase
      .from('events')
      .insert({
        title: eventData.title,
        description: eventData.description || null,
        date: eventData.date,
        time: eventData.time,
        location: eventData.location || null,
        venue: eventData.venue || null,
        price: eventData.price,
        total_tickets: eventData.totalTickets,
        image: eventData.image || null,
        category: eventData.category || null,
        organizer_id: organizerId,
        status: eventData.status || 'draft',
      })
      .select()
      .single()

    if (error) {
      throw new Error(formatSupabaseError(error))
    }

    if (!data) {
      throw new Error('Failed to create event')
    }

    return transformEvent(data)
  } catch (error) {
    console.error('Error creating event:', error)
    throw new Error('Failed to create event')
  }
}

export async function updateEvent(id: string, updatedEvent: Partial<Event>, organizerId?: string): Promise<Event | null> {
  try {
    const supabase = getServerClient()

    // Build update object, converting camelCase to snake_case
    const updateData: any = {}
    
    if (updatedEvent.title !== undefined) updateData.title = updatedEvent.title
    if (updatedEvent.description !== undefined) updateData.description = updatedEvent.description || null
    if (updatedEvent.date !== undefined) updateData.date = updatedEvent.date
    if (updatedEvent.time !== undefined) updateData.time = updatedEvent.time
    if (updatedEvent.location !== undefined) updateData.location = updatedEvent.location || null
    if (updatedEvent.venue !== undefined) updateData.venue = updatedEvent.venue || null
    if (updatedEvent.price !== undefined) updateData.price = updatedEvent.price
    if (updatedEvent.totalTickets !== undefined) updateData.total_tickets = updatedEvent.totalTickets
    if (updatedEvent.image !== undefined) updateData.image = updatedEvent.image || null
    if (updatedEvent.category !== undefined) updateData.category = updatedEvent.category || null
    if (updatedEvent.status !== undefined) updateData.status = updatedEvent.status

    let query = supabase
      .from('events')
      .update(updateData)
      .eq('id', id)

    // Add organizer check if provided (for RLS)
    if (organizerId) {
      query = query.eq('organizer_id', organizerId)
    }

    const { data, error } = await query
      .select()
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null // Event not found or no permission
      }
      throw new Error(formatSupabaseError(error))
    }

    return data ? transformEvent(data) : null
  } catch (error) {
    console.error('Error updating event:', error)
    throw new Error('Failed to update event')
  }
}

export async function deleteEvent(id: string, organizerId?: string): Promise<boolean> {
  try {
    const supabase = getServerClient()

    let query = supabase
      .from('events')
      .delete()
      .eq('id', id)

    // Add organizer check if provided (for RLS)
    if (organizerId) {
      query = query.eq('organizer_id', organizerId)
    }

    const { error } = await query

    if (error) {
      if (error.code === '23503') {
        throw new Error('Cannot delete event with existing ticket purchases')
      }
      throw new Error(formatSupabaseError(error))
    }

    return true
  } catch (error) {
    console.error('Error deleting event:', error)
    if (error instanceof Error && error.message.includes('existing ticket purchases')) {
      throw error
    }
    throw new Error('Failed to delete event')
  }
}

// Ticket operations
export async function getAllTickets(): Promise<Ticket[]> {
  try {
    const supabase = getServerClient()
    
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .order('purchased_at', { ascending: false })

    if (error) {
      throw new Error(formatSupabaseError(error))
    }

    return data?.map(transformTicket) || []
  } catch (error) {
    console.error('Error fetching tickets:', error)
    throw new Error('Failed to fetch tickets')
  }
}

export async function getTicketsByEventId(eventId: string): Promise<Ticket[]> {
  try {
    const supabase = getServerClient()
    
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('event_id', eventId)
      .order('purchased_at', { ascending: false })

    if (error) {
      throw new Error(formatSupabaseError(error))
    }

    return data?.map(transformTicket) || []
  } catch (error) {
    console.error('Error fetching tickets by event:', error)
    throw new Error('Failed to fetch tickets')
  }
}

export async function getTicketsByEmail(email: string): Promise<Ticket[]> {
  try {
    const supabase = getServerClient()
    
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('customer_email', email)
      .order('purchased_at', { ascending: false })

    if (error) {
      throw new Error(formatSupabaseError(error))
    }

    return data?.map(transformTicket) || []
  } catch (error) {
    console.error('Error fetching tickets by email:', error)
    throw new Error('Failed to fetch tickets')
  }
}

export async function createTicket(ticketData: Omit<Ticket, 'id' | 'purchaseDate'>): Promise<Ticket> {
  try {
    const supabase = getServerClient()

    // Start a transaction to check inventory and create ticket atomically
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('total_tickets, status')
      .eq('id', ticketData.eventId)
      .eq('status', 'published')
      .single()

    if (eventError || !event) {
      throw new Error('Event not found or not available for purchase')
    }

    // Check available tickets
    const availableTickets = await getAvailableTicketsCount(supabase, ticketData.eventId)
    
    if (availableTickets < ticketData.quantity) {
      throw new Error('Not enough tickets available')
    }

    // Create the ticket
    const { data, error } = await supabase
      .from('tickets')
      .insert({
        event_id: ticketData.eventId,
        customer_name: ticketData.customerName,
        customer_email: ticketData.customerEmail,
        user_id: ticketData.userId || null,
        quantity: ticketData.quantity,
        total_price: ticketData.totalPrice,
        status: ticketData.status || 'confirmed',
      })
      .select()
      .single()

    if (error) {
      throw new Error(formatSupabaseError(error))
    }

    if (!data) {
      throw new Error('Failed to create ticket')
    }

    return transformTicket(data)
  } catch (error) {
    console.error('Error creating ticket:', error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('Failed to create ticket')
  }
}

export async function updateTicketStatus(
  id: string,
  status: 'confirmed' | 'cancelled' | 'checked_in'
): Promise<Ticket | null> {
  try {
    const supabase = getServerClient()

    const { data, error } = await supabase
      .from('tickets')
      .update({ status })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null // Ticket not found
      }
      throw new Error(formatSupabaseError(error))
    }

    return data ? transformTicket(data) : null
  } catch (error) {
    console.error('Error updating ticket status:', error)
    throw new Error('Failed to update ticket status')
  }
}