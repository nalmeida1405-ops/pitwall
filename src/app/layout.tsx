import type { Metadata } from 'next'
import { ThemeProvider } from 'next-themes'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Pitwall — F1 Race Analysis',
    template: '%s | Pitwall',
  },
  description:
    'AI-powered Formula 1 race reports, standings, and strategy analysis for every Grand Prix.',
  keywords: ['Formula 1', 'F1', 'race analysis', 'standings', 'strategy', 'Grand Prix'],
  openGraph: {
    title: 'Pitwall — F1 Race Analysis',
    description: 'AI-powered post-race reports and strategy analysis for every Grand Prix.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange={false}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
