import type { Metadata } from "next";
import "./globals.css";
import Navigation from "./components/Navigation";

export const metadata: Metadata = {
  title: "NeighborTix - Your Neighborhood, Your Events",
  description:
    "Find amazing events happening right in your community. From concerts to workshops, there's always something exciting!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navigation />
        <main className="min-h-screen">{children}</main>
        <footer className="bg-gray-900 text-white py-8 mt-16">
          <div className="container mx-auto px-4 text-center">
            <p>&copy; 2025 Local Events Tickets. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
