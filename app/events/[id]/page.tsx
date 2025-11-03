"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Event } from "@/lib/types";

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    quantity: 1,
  });

  useEffect(() => {
    fetchEvent();
  }, [params.id]);

  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/events/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setEvent(data);
      }
    } catch (error) {
      console.error("Failed to fetch event:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPurchasing(true);

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventId: params.id,
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          quantity: formData.quantity,
        }),
      });

      if (response.ok) {
        setPurchaseSuccess(true);
        fetchEvent(); // Refresh event data
        setTimeout(() => {
          router.push("/my-tickets");
        }, 2000);
      } else {
        const error = await response.json();
        alert(error.error || "Failed to purchase ticket");
      }
    } catch (error) {
      console.error("Failed to purchase ticket:", error);
      alert("Failed to purchase ticket. Please try again.");
    } finally {
      setPurchasing(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading event...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Event Not Found
          </h1>
          <button onClick={() => router.push("/")} className="btn-primary">
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  const isSoldOut = event.availableTickets === 0;
  const totalPrice = event.price * formData.quantity;

  return (
    <div className="container mx-auto px-4 py-8">
      <button
        onClick={() => router.back()}
        className="mb-6 text-primary-600 hover:text-primary-700 font-medium flex items-center"
      >
        ← Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Event Details */}
        <div>
          <div className="relative bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl h-96 flex items-center justify-center mb-6 overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-fuchsia-600 to-pink-600 opacity-90"></div>
            <span className="relative text-white text-8xl animate-pulse">
              {getCategoryEmoji(event.category)}
            </span>
          </div>

          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {event.title}
          </h1>

          <div className="flex items-center gap-2 mb-6">
            <span className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm font-medium">
              {event.category}
            </span>
            {isSoldOut && (
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                SOLD OUT
              </span>
            )}
          </div>

          <p className="text-gray-700 text-lg mb-8 leading-relaxed">
            {event.description}
          </p>

          <div className="space-y-4 bg-gray-50 rounded-xl p-6">
            <div className="flex items-start">
              <span className="text-2xl mr-4">📅</span>
              <div>
                <h3 className="font-semibold text-gray-900">Date & Time</h3>
                <p className="text-gray-600">
                  {formatDate(event.date)} at {event.time}
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <span className="text-2xl mr-4">📍</span>
              <div>
                <h3 className="font-semibold text-gray-900">Location</h3>
                <p className="text-gray-600">{event.venue}</p>
                <p className="text-gray-600">{event.location}</p>
              </div>
            </div>

            <div className="flex items-start">
              <span className="text-2xl mr-4">🎫</span>
              <div>
                <h3 className="font-semibold text-gray-900">
                  Tickets Available
                </h3>
                <p className="text-gray-600">
                  {event.availableTickets} of {event.totalTickets} remaining
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <span className="text-2xl mr-4">💰</span>
              <div>
                <h3 className="font-semibold text-gray-900">
                  Price per ticket
                </h3>
                <p className="text-2xl font-bold text-primary-600">
                  ${event.price}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Purchase Form */}
        <div>
          <div className="bg-white rounded-2xl shadow-2xl p-8 sticky top-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Purchase Tickets
            </h2>

            {purchaseSuccess ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                <div className="text-5xl mb-4">✅</div>
                <h3 className="text-xl font-bold text-green-900 mb-2">
                  Purchase Successful!
                </h3>
                <p className="text-green-700 mb-4">
                  Your tickets have been confirmed. Check your email for
                  details.
                </p>
                <p className="text-sm text-green-600">
                  Redirecting to My Tickets...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="customerName"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="customerName"
                    required
                    disabled={isSoldOut}
                    value={formData.customerName}
                    onChange={(e) =>
                      setFormData({ ...formData, customerName: e.target.value })
                    }
                    className="input-field"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customerEmail"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="customerEmail"
                    required
                    disabled={isSoldOut}
                    value={formData.customerEmail}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        customerEmail: e.target.value,
                      })
                    }
                    className="input-field"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quantity"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Number of Tickets
                  </label>
                  <input
                    type="number"
                    id="quantity"
                    min="1"
                    max={event.availableTickets}
                    required
                    disabled={isSoldOut}
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantity: parseInt(e.target.value),
                      })
                    }
                    className="input-field"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Maximum {event.availableTickets} tickets available
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Ticket Price:</span>
                    <span className="font-semibold">${event.price}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Quantity:</span>
                    <span className="font-semibold">{formData.quantity}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-900">
                        Total:
                      </span>
                      <span className="text-2xl font-bold text-primary-600">
                        ${totalPrice}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={purchasing || isSoldOut}
                  className="btn-primary w-full"
                >
                  {purchasing
                    ? "Processing..."
                    : isSoldOut
                    ? "Sold Out"
                    : "Purchase Tickets"}
                </button>
              </form>
            )}
          </div>
        </div>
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
