import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/inter';
import './globals.css';

export const metadata: Metadata = {
  title: 'Creators.app | Frontend demo',
  description: 'Creators.app onboarding, a frontend assignment demo. Use sample details only.',
  robots: { index: false, follow: false },
};
export default function RootLayout({children}: {children: ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
