import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { ServerWakeup } from '@/components/ui/ServerWakeup';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'Space Debris Detection Dashboard',
  description: 'Mission Operations Control Room for Orbital Debris Tracking powered by YOLOv8s + ByteTrack',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#f8f9fb] text-gray-800 antialiased min-h-screen">
        <Navbar />
        <div className="flex">
          <main className="flex-1 min-h-[calc(100vh-4rem)] pt-16">
            {children}
          </main>
        </div>
        <ServerWakeup />
      </body>
    </html>
  );
}
