# 🎟️ NeighborTix - Your Neighborhood, Your Events

A modern, full-featured ticketing platform for local events built with Next.js 14, TypeScript, and Tailwind CSS. Discover amazing events happening right in your community!

## ✨ Features

- **Event Discovery**: Browse and search local events with category filters
- **Ticket Purchasing**: Easy-to-use ticket purchase flow with quantity selection
- **Admin Dashboard**: Complete event management system (Create, Read, Update, Delete)
- **Ticket Management**: View purchased tickets by email
- **Responsive Design**: Beautiful UI that works on all devices
- **Real-time Updates**: Live availability tracking for event tickets

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Run the development server**

   ```bash
   npm run dev
   ```

3. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
ticket-site/
├── app/
│   ├── api/              # API routes
│   │   ├── events/       # Event CRUD operations
│   │   └── tickets/      # Ticket purchase operations
│   ├── components/       # Reusable React components
│   ├── events/[id]/      # Event detail page
│   ├── admin/            # Admin dashboard
│   ├── my-tickets/       # User ticket management
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── lib/
│   ├── db.ts             # Database operations
│   └── types.ts          # TypeScript interfaces
├── data/
│   ├── events.json       # Events data store
│   └── tickets.json      # Tickets data store
└── public/               # Static assets
```

## 🎯 Key Pages

### Home Page (`/`)

- Browse all available events
- Search events by name, description, or location
- Filter events by category
- View event cards with key information

### Event Detail (`/events/[id]`)

- Detailed event information
- Ticket purchase form
- Real-time availability updates
- Price calculation

### Admin Dashboard (`/admin`)

- Create new events
- Edit existing events
- Delete events
- View statistics (total events, tickets sold, etc.)
- Comprehensive event table

### My Tickets (`/my-tickets`)

- Search tickets by email
- View all purchased tickets
- See ticket details and order information
- Track total spending

## 🛠️ Technologies Used

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Data Storage**: JSON file-based database
- **UUID**: For generating unique IDs

## 📝 API Routes

### Events API

- `GET /api/events` - Get all events
- `POST /api/events` - Create a new event
- `GET /api/events/[id]` - Get event by ID
- `PUT /api/events/[id]` - Update event
- `DELETE /api/events/[id]` - Delete event

### Tickets API

- `GET /api/tickets` - Get all tickets (supports email query param)
- `POST /api/tickets` - Purchase tickets

## 🎨 Design Features

- Modern gradient color scheme
- Card-based layouts
- Smooth transitions and hover effects
- Responsive grid system
- Category-based emoji icons
- Loading states and animations
- Form validation

## 💾 Data Storage

This application uses a simple JSON file-based storage system located in the `/data` directory:

- `events.json` - Stores all event data
- `tickets.json` - Stores all ticket purchases

The system automatically initializes these files on first run with sample events.

## 🔐 Admin Features

The admin dashboard provides full event management capabilities:

- Create events with all necessary details
- Edit event information including availability
- Delete events (with confirmation)
- View real-time statistics
- Track ticket sales per event

## 📱 Responsive Design

The application is fully responsive and optimized for:

- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (< 768px)

## 🚀 Production Build

To create a production build:

```bash
npm run build
npm start
```

## 🧪 Sample Events

The application comes pre-populated with three sample events:

1. Summer Music Festival
2. Tech Conference 2025
3. Food & Wine Festival

You can modify or delete these through the admin dashboard.

## 📄 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

Built with ❤️ using Next.js and Tailwind CSS
