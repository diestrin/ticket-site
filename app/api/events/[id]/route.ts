import { NextRequest, NextResponse } from "next/server";
import { getEventByIdWithAvailability, updateEvent, deleteEvent } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const event = await getEventByIdWithAvailability(params.id);

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json(event);
  } catch (error) {
    console.error('API Error fetching event:', error);
    return NextResponse.json(
      { error: "Failed to fetch event" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    
    // TODO: Extract organizer ID from Supabase auth when authentication is implemented
    // For now, allow updates without organizer verification
    const organizerId = undefined; // This should be replaced with auth.uid() from Supabase auth
    
    const event = await updateEvent(params.id, body, organizerId);

    if (!event) {
      return NextResponse.json({ error: "Event not found or permission denied" }, { status: 404 });
    }

    return NextResponse.json(event);
  } catch (error) {
    console.error('API Error updating event:', error);
    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // TODO: Extract organizer ID from Supabase auth when authentication is implemented
    // For now, allow deletes without organizer verification
    const organizerId = undefined; // This should be replaced with auth.uid() from Supabase auth
    
    const success = await deleteEvent(params.id, organizerId);

    if (!success) {
      return NextResponse.json({ error: "Event not found or permission denied" }, { status: 404 });
    }

    return NextResponse.json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error('API Error deleting event:', error);
    
    // Handle specific error for events with tickets
    if (error instanceof Error && error.message.includes('existing ticket purchases')) {
      return NextResponse.json(
        { error: "Cannot delete event with existing ticket purchases" },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Failed to delete event" },
      { status: 500 }
    );
  }
}