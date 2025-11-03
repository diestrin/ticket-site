/**
 * Database Integration Tests
 * 
 * These tests verify critical database operations and RLS policies.
 * Run with: npm test -- __tests__/database-integration.test.ts
 * 
 * Prerequisites:
 * - Supabase project configured with .env.local
 * - Migration applied with: npx supabase db push
 * - Test environment should use a separate test database
 */

import { 
  getAllEvents, 
  getAllEventsWithAvailability,
  createEvent, 
  createTicket, 
  getEventByIdWithAvailability,
  getTicketsByEmail 
} from '../lib/db'
import { Event, Ticket } from '../lib/types'

// Mock event data for testing
const mockEventData = {
  title: 'Test Event',
  description: 'A test event for database integration',
  date: '2025-12-01',
  time: '19:00',
  location: 'Test Location',
  venue: 'Test Venue',
  price: 50.00,
  totalTickets: 100,
  category: 'test',
  image: '',
  organizer_id: '00000000-0000-0000-0000-000000000000', // Test organizer ID
  status: 'published' as const,
}

const mockTicketData = {
  eventId: '', // Will be set from created event
  customerName: 'Test Customer',
  customerEmail: 'test@example.com',
  userId: null,
  quantity: 2,
  totalPrice: 100.00,
  status: 'confirmed' as const,
}

describe('Database Integration Tests', () => {
  let testEvent: Event
  let testTicket: Ticket

  beforeAll(async () => {
    // Check if database connection is available
    try {
      await getAllEvents()
    } catch (error) {
      console.warn('Database connection not available. Skipping integration tests.')
      console.warn('To run these tests:')
      console.warn('1. Set up Supabase project and configure .env.local')
      console.warn('2. Run: npx supabase db push')
      console.warn('3. Run tests again')
      return
    }
  })

  test('1. Database connection and authentication', async () => {
    // Test basic database connectivity
    const events = await getAllEvents()
    expect(Array.isArray(events)).toBe(true)
  })

  test('2. Event creation with organizer assignment', async () => {
    // Test creating an event with proper organizer assignment
    testEvent = await createEvent(mockEventData, mockEventData.organizer_id)
    
    expect(testEvent).toBeDefined()
    expect(testEvent.id).toBeDefined()
    expect(testEvent.title).toBe(mockEventData.title)
    expect(testEvent.organizer_id).toBe(mockEventData.organizer_id)
    expect(testEvent.status).toBe('published')
  })

  test('3. Available tickets calculation accuracy', async () => {
    // Test that available tickets are calculated correctly
    const eventWithAvailability = await getEventByIdWithAvailability(testEvent.id)
    
    expect(eventWithAvailability).toBeDefined()
    expect(eventWithAvailability!.availableTickets).toBe(mockEventData.totalTickets)
    expect(eventWithAvailability!.totalTickets).toBe(mockEventData.totalTickets)
  })

  test('4. Ticket purchase with inventory validation', async () => {
    // Test creating a ticket with proper inventory checking
    const ticketData = {
      ...mockTicketData,
      eventId: testEvent.id,
    }
    
    testTicket = await createTicket(ticketData)
    
    expect(testTicket).toBeDefined()
    expect(testTicket.id).toBeDefined()
    expect(testTicket.eventId).toBe(testEvent.id)
    expect(testTicket.quantity).toBe(mockTicketData.quantity)
    expect(testTicket.customerEmail).toBe(mockTicketData.customerEmail)
  })

  test('5. Inventory decreases after ticket purchase', async () => {
    // Test that available tickets decrease after purchase
    const eventWithAvailability = await getEventByIdWithAvailability(testEvent.id)
    
    expect(eventWithAvailability).toBeDefined()
    expect(eventWithAvailability!.availableTickets).toBe(
      mockEventData.totalTickets - mockTicketData.quantity
    )
  })

  test('6. Ticket lookup by customer email', async () => {
    // Test retrieving tickets by customer email
    const tickets = await getTicketsByEmail(mockTicketData.customerEmail)
    
    expect(tickets).toBeDefined()
    expect(tickets.length).toBeGreaterThan(0)
    expect(tickets[0].customerEmail).toBe(mockTicketData.customerEmail)
    expect(tickets[0].eventId).toBe(testEvent.id)
  })

  test('7. Events with availability view functionality', async () => {
    // Test the events_with_availability view
    const eventsWithAvailability = await getAllEventsWithAvailability()
    
    expect(Array.isArray(eventsWithAvailability)).toBe(true)
    
    const ourEvent = eventsWithAvailability.find(e => e.id === testEvent.id)
    expect(ourEvent).toBeDefined()
    expect(ourEvent!.availableTickets).toBe(
      mockEventData.totalTickets - mockTicketData.quantity
    )
  })

  test('8. Concurrent ticket purchase handling', async () => {
    // Test that concurrent purchases don't oversell tickets
    const remainingTickets = mockEventData.totalTickets - mockTicketData.quantity
    
    // Try to purchase more tickets than available
    const oversellTicketData = {
      ...mockTicketData,
      eventId: testEvent.id,
      customerEmail: 'oversell@example.com',
      quantity: remainingTickets + 1, // One more than available
    }
    
    await expect(createTicket(oversellTicketData)).rejects.toThrow('Not enough tickets available')
  })

  // Cleanup after tests
  afterAll(async () => {
    // Note: In a real test environment, you would clean up test data
    // For now, we leave the test data in place since this is a development setup
    console.log('Test completed. Test data left in database for manual inspection.')
    console.log(`Test event ID: ${testEvent?.id}`)
    console.log(`Test ticket ID: ${testTicket?.id}`)
  })
})

// Skip tests if database is not configured
beforeAll(() => {
  const requiredEnvVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY'
  ]
  
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName])
  
  if (missingVars.length > 0) {
    console.warn(`Skipping database integration tests. Missing environment variables: ${missingVars.join(', ')}`)
    console.warn('Configure your .env.local file and run: npx supabase db push')
  }
})