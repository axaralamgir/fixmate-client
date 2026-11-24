import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ),
  title: {
    default: "FixMate — Smart Device & Appliance Repair",
    template: "%s | FixMate",
  },
  description:
    "Book trusted technicians for smartphone, laptop, AC, refrigerator, TV and appliance repairs. Transparent pricing, verified professionals and secure online payment.",
  applicationName: "FixMate",
  keywords: [
    "repair service",
    "appliance repair",
    "technician",
    "smartphone repair",
    "laptop repair",
    "AC repair",
  ],
  openGraph: {
    type: "website",
    siteName: "FixMate",
    title: "FixMate — Smart Device & Appliance Repair",
    description:
      "Book trusted technicians for smartphone, laptop, AC, refrigerator, TV and appliance repairs.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to content
        </a>
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
