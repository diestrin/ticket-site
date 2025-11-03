# Tech Stack

## Framework & Runtime
- **Application Framework:** Next.js 14 (App Router)
- **Language/Runtime:** TypeScript 5.4+, Node.js 20+
- **Package Manager:** Yarn (lockfile present in project)

## Frontend
- **JavaScript Framework:** React 18.3+
- **CSS Framework:** Tailwind CSS 3.4+
- **UI Components:** Custom components built with Tailwind (no component library currently)
- **Form Handling:** React Hook Form (recommended addition)
- **State Management:** React Context API / Server Components state (leverage Next.js 14 patterns)

## Database & Storage
- **Database:** Supabase (PostgreSQL)
- **ORM/Query Builder:** Supabase JavaScript Client
- **File Storage:** Supabase Storage (for event images, ticket PDFs)
- **Current Storage:** JSON file storage in `/data` directory (migration planned)

## Authentication & Authorization
- **Authentication:** Supabase Auth
- **Session Management:** Supabase session handling with Next.js middleware
- **Authorization:** Row Level Security (RLS) policies in Supabase

## Payment Processing
- **Payment Gateway:** BitPay
- **Cryptocurrency Support:** Bitcoin, Ethereum, and other BitPay-supported currencies
- **Traditional Payments:** Credit/debit cards via BitPay
- **Webhook Handling:** Next.js API routes for payment confirmations

## Email & Notifications
- **Email Service:** Resend (recommended) or SendGrid
  - Resend: Modern API, great developer experience, competitive pricing
  - SendGrid: Established provider, robust features, higher volume support
- **Email Templates:** React Email (for type-safe email templates)
- **Transactional Emails:** Purchase confirmations, event reminders, organizer notifications

## QR Code & Ticket Generation
- **QR Code Generation:** qrcode library (or qr-code-styling for customization)
- **PDF Generation:** jsPDF or react-pdf for downloadable tickets
- **QR Code Scanning:** html5-qrcode or jsQR for organizer ticket validation

## Search & Discovery
- **Search:** Supabase full-text search (PostgreSQL FTS)
- **Geolocation:** Browser Geolocation API
- **Maps:** Mapbox GL JS or Google Maps JavaScript API (for location visualization)
- **Geocoding:** Mapbox Geocoding API or Google Geocoding API

## Testing & Quality
- **Test Framework:** Jest (for unit tests), React Testing Library
- **E2E Testing:** Playwright or Cypress (recommended addition)
- **Linting/Formatting:** ESLint (Next.js default config), Prettier (recommended addition)
- **Type Checking:** TypeScript strict mode

## Deployment & Infrastructure
- **Hosting:** Vercel (optimal for Next.js deployment)
- **Database Hosting:** Supabase Cloud
- **CDN:** Vercel Edge Network (automatic)
- **Environment Variables:** Vercel Environment Variables + local .env files
- **CI/CD:** Vercel Git integration (automatic deployments)

## Development Tools
- **Version Control:** Git
- **IDE Setup:** VSCode recommended (with TypeScript, ESLint, Tailwind CSS extensions)
- **Local Development:** Nix shell environment (shell.nix present)
- **API Testing:** Postman or Thunder Client (for testing API routes)

## Monitoring & Analytics
- **Error Tracking:** Sentry (recommended addition)
- **Analytics:** Vercel Analytics or Google Analytics
- **Performance Monitoring:** Vercel Speed Insights
- **Logging:** Supabase logs + Vercel function logs

## Third-Party Services
- **Authentication:** Supabase Auth
- **Email:** Resend or SendGrid
- **Payments:** BitPay
- **File Storage:** Supabase Storage
- **Database:** Supabase (PostgreSQL)

## Security
- **HTTPS:** Enforced via Vercel
- **CSRF Protection:** Next.js built-in protection
- **SQL Injection Prevention:** Supabase parameterized queries
- **XSS Prevention:** React automatic escaping
- **Rate Limiting:** Vercel Edge Middleware or Supabase rate limiting

## Utilities & Libraries
- **Date/Time:** date-fns or dayjs (lightweight date manipulation)
- **UUID Generation:** uuid (already in dependencies)
- **Validation:** Zod (for schema validation)
- **API Client:** Native fetch with Supabase client
- **Image Optimization:** Next.js Image component (built-in)

## Migration Notes
- **From:** JSON file storage in `/data` directory
- **To:** Supabase PostgreSQL with proper relational schema
- **Strategy:** Create migration scripts to transfer existing event data to database while preserving data integrity
- **Backward Compatibility:** Maintain JSON file reading during transition period if needed
