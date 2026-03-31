import type { Metadata } from 'next';
import Nav from '@/components/nav';
import './globals.css';

export const metadata: Metadata = {
  title: 'Thumos Gym CRM',
  description: 'Gym outreach and partnership management dashboard',
  manifest: '/manifest.json',
  themeColor: '#C41E1E',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#111111] text-[#F5F0E8]">
        <div className="flex min-h-screen">
          <Nav />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
