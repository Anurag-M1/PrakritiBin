import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PrakritiBin · Delhi Waste Management Innovation Portal",
  description: "Government of NCT of Delhi — Decentralized Black Soldier Fly Bioconversion Pod. Showcasing innovation, simulating impact, planning pilots, generating reports.",
  keywords: ["Delhi Government", "Waste Management", "PrakritiBin", "BSF", "Bioconversion", "Swachh Bharat"],
  authors: [{ name: "Government of NCT of Delhi" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "PrakritiBin · Delhi Waste Management Innovation Portal",
    description: "Decentralized Black Soldier Fly Bioconversion Pod",
    siteName: "PrakritiBin Portal",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
