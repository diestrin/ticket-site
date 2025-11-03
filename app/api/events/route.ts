import { NextRequest, NextResponse } from "next/server";
import { getAllEventsWithAvailability, createEvent } from "@/lib/db";
import { Event } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  try {
    const events = await getAllEventsWithAvailability();
    return NextResponse.json(events);
  } catch (error) {
    console.error('API Error fetching events:', error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // TODO: Extract user ID from Supabase auth when authentication is implemented
    // For now, use a placeholder organizer ID
    const organizerId = uuidv4(); // This should be replaced with auth.uid() from Supabase auth

    const newEventData = {
      title: body.title,
      description: body.description || '',
      date: body.date,
      time: body.time,
      location: body.location || '',
      venue: body.venue || '',
      price: parseFloat(body.price),
      totalTickets: parseInt(body.totalTickets),
      category: body.category || '',
      image: body.image || '',
      organizer_id: organizerId,
      status: body.status || 'published' as const,
    };

    const event = await createEvent(newEventData, organizerId);
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error('API Error creating event:', error);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    );
  }
}