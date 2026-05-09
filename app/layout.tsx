import type { Metadata } from "next"
import { Playfair_Display, DM_Mono, Instrument_Sans } from "next/font/google"
import { SpeedInsights } from '@vercel/speed-insights/next';
import { AuthProvider } from "@/components/auth/auth-provider"
import "./globals.css"

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
})
const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
})
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Foliocraft — Portfolios from LinkedIn",
  description: "Turn your LinkedIn export into a beautiful developer portfolio in 60 seconds.",
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${dmMono.variable} ${instrumentSans.variable} bg-[#0C0C0A] text-[#F6F1E8] font-sans antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
