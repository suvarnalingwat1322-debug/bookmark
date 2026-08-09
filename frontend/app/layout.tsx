import './globals.css';
import type { Metadata } from 'next';
import Navbar from '../components/Navbar';

export const metadata: Metadata = {
  title: 'BookMart | Buy & Sell Books',
  description: 'Premium dark marketplace for used, new and rare books.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-midnight text-white">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
