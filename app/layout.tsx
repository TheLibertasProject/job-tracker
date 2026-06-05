import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/layout/Header";
import { StoreProvider } from "@/components/layout/StoreProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "JobTrack — Job Application Tracker",
    template: "%s | JobTrack",
  },
  description:
    "Track every job application in one place. Manage your interviews, follow-ups, and offers with a beautiful, fast dashboard.",
  keywords: ["job tracker", "job application", "career", "interview tracker", "job search"],
  authors: [{ name: "JobTrack" }],
  openGraph: {
    title: "JobTrack — Job Application Tracker",
    description: "Track every job application in one place.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "JobTrack — Job Application Tracker",
    description: "Track every job application in one place.",
  },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f14" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider>
            <StoreProvider>
              <Header />
              <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6">
                {children}
              </main>
              <Toaster position="bottom-right" richColors />
            </StoreProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
