"use client";

import { useState } from "react";
import { Ticket, Event } from "@/lib/types";

export default function MyTicketsPage() {
  const [email, setEmail] = useState("");
  const [tickets, setTickets] = useState<(Ticket & { event?: Event })[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);

    try {
      const response = await fetch(
        `/api/tickets?email=${encodeURIComponent(email)}`
      );
      const ticketsData = await response.json();

      // Fetch event details for each ticket
      const ticketsWithEvents = await Promise.all(
        ticketsData.map(async (ticket: Ticket) => {
          try {
            const eventResponse = await fetch(`/api/events/${ticket.eventId}`);
            if (eventResponse.ok) {
              const event = await eventResponse.json();
              return { ...ticket, event };
            }
          } catch (error) {
            console.error("Failed to fetch event:", error);
          }
          return ticket;
        })
      );

      setTickets(ticketsWithEvents);
    } catch (error) {
      console.error("Failed to fetch tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">My Tickets</h1>

        {/* Search Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Find Your Tickets
          </h2>
          <p className="text-gray-600 mb-6">
            Enter the email address you used when purchasing tickets to view
            your orders.
          </p>

          <form onSubmit={handleSearch} className="flex gap-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="input-field flex-1"
            />
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
        </div>

        {/* Results */}
        {searched && (
          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                <p className="mt-4 text-gray-600">Loading your tickets...</p>
              </div>
            ) : tickets.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">🎫</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No Tickets Found
                </h3>
                <p className="text-gray-600">
                  We couldn't find any tickets associated with this email
                  address.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Your Tickets ({tickets.length})
                  </h2>
                </div>

                {tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all border border-gray-100"
                  >
                    <div className="flex flex-col md:flex-row">
                      {/* Event Image */}
                      {ticket.event && (
                        <div className="bg-gradient-to-br from-primary-500 to-primary-700 w-full md:w-48 h-48 flex items-center justify-center">
                          <span className="text-white text-5xl">
                            {getCategoryEmoji(ticket.event.category)}
                          </span>
                        </div>
                      )}

                      {/* Ticket Details */}
                      <div className="flex-1 p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">
                              {ticket.event?.title || "Event"}
                            </h3>
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                                ticket.status === "confirmed"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {ticket.status.toUpperCase()}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-500">
                              Order ID
                            </div>
                            <div className="text-sm font-mono text-gray-700">
                              {ticket.id.substring(0, 8).toUpperCase()}
                            </div>
                          </div>
                        </div>

                        {ticket.event && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="flex items-start">
                              <span className="mr-2">📅</span>
                              <div>
                                <div className="text-sm text-gray-500">
                                  Date & Time
                                </div>
                                <div className="font-medium text-gray-900">
                                  {formatDate(ticket.event.date)} at{" "}
                                  {ticket.event.time}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-start">
                              <span className="mr-2">📍</span>
                              <div>
                                <div className="text-sm text-gray-500">
                                  Location
                                </div>
                                <div className="font-medium text-gray-900">
                                  {ticket.event.venue}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {ticket.event.location}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-start">
                              <span className="mr-2">🎫</span>
                              <div>
                                <div className="text-sm text-gray-500">
                                  Quantity
                                </div>
                                <div className="font-medium text-gray-900">
                                  {ticket.quantity}{" "}
                                  {ticket.quantity === 1 ? "ticket" : "tickets"}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-start">
                              <span className="mr-2">💰</span>
                              <div>
                                <div className="text-sm text-gray-500">
                                  Total Paid
                                </div>
                                <div className="font-bold text-primary-600 text-lg">
                                  ${ticket.totalPrice}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="pt-4 border-t border-gray-200">
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <div>
                              <span className="font-medium">Customer:</span>{" "}
                              {ticket.customerName}
                            </div>
                            <div>
                              <span className="font-medium">Purchased:</span>{" "}
                              {formatDateTime(ticket.purchaseDate)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Summary */}
                <div className="bg-primary-50 rounded-xl p-6 border border-primary-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-primary-700 font-medium mb-1">
                        Total Tickets
                      </div>
                      <div className="text-3xl font-bold text-primary-900">
                        {tickets.reduce(
                          (sum, ticket) => sum + ticket.quantity,
                          0
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-primary-700 font-medium mb-1">
                        Total Spent
                      </div>
                      <div className="text-3xl font-bold text-primary-900">
                        $
                        {tickets.reduce(
                          (sum, ticket) => sum + ticket.totalPrice,
                          0
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function getCategoryEmoji(category: string): string {
  const emojiMap: { [key: string]: string } = {
    Music: "🎵",
    Technology: "💻",
    Food: "🍴",
    Sports: "⚽",
    Art: "🎨",
    Theater: "🎭",
    Business: "💼",
  };

  return emojiMap[category] || "🎪";
}
