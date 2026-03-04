import type { Metadata } from 'next';
import { Providers } from '@/lib/providers';
import '@/app/globals.css';

export const metadata: Metadata = {
  title: 'AI Readiness Assessment - Zensar',
  description: 'Assess your organization\'s AI readiness and get personalized accelerator recommendations',
  viewport: 'width=device-width, initial-scale=1.0',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
