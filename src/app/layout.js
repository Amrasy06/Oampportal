import ThemeClient from './ThemeClient';
import FaviconUpdater from './FaviconUpdater';

export const metadata = {
  title: 'OAMP Portal',
  description: 'OAMP Portal',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body style={{ margin: 0 }}>
        <ThemeClient>
          <FaviconUpdater />
          {children}
        </ThemeClient>
      </body>
    </html>
  );
}
