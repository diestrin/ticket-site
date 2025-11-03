import { NextRequest, NextResponse } from "next/server";
import {
  getAllTickets,
  createTicket,
  getTicketsByEmail,
  getEventByIdWithAvailability,
} from "@/lib/db";
import { Ticket } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const email = searchParams.get("email");

    if (email) {
      const tickets = await getTicketsByEmail(email);
      return NextResponse.json(tickets);
    }

    const tickets = await getAllTickets();
    return NextResponse.json(tickets);
  } catch (error) {
    console.error('API Error fetching tickets:', error);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check if event exists and get current price
    const event = await getEventByIdWithAvailability(body.eventId);

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    if (event.status !== 'published') {
      return NextResponse.json({ error: "Event is not available for purchase" }, { status: 400 });
    }

    if (event.availableTickets < body.quantity) {
      return NextResponse.json(
        { error: "Not enough tickets available" },
        { status: 400 }
      );
    }

    // Create ticket with atomic inventory check
    const newTicketData = {
      eventId: body.eventId,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      userId: body.userId || null, // Optional for guest purchases
      quantity: parseInt(body.quantity),
      totalPrice: event.price * parseInt(body.quantity),
      status: "confirmed" as const,
    };

    const ticket = await createTicket(newTicketData);
    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    console.error('API Error creating ticket:', error);
    
    // Handle specific inventory errors
    if (error instanceof Error) {
      if (error.message.includes('Not enough tickets available')) {
        return NextResponse.json(
          { error: "Not enough tickets available" },
          { status: 400 }
        );
      }
      if (error.message.includes('Event not found')) {
        return NextResponse.json(
          { error: "Event not found or not available for purchase" },
          { status: 404 }
        );
      }
    }
    
    return NextResponse.json(
      { error: "Failed to create ticket" },
      { status: 500 }
    );
  }
}