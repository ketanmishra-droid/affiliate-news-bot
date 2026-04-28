import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AffiliateNewsBot — News Intel Dashboard',
  description: 'News-driven creative angles for affiliate offers',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground">{children}</body>
    </html>
  );
}
