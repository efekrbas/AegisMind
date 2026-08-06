import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AegisMind Command Center',
  description: 'Autonomous Infrastructure Monitoring & Self-Healing Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
