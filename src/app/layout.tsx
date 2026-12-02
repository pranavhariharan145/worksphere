import { Suspense } from 'react';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={<div className="p-6">Loading...</div>}>
          {children}
        </Suspense>
      </body>
    </html>
  );
}
