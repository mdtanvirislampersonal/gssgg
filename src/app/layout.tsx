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
  title: "রক্তদান - Blood Donation Platform",
  description: "Connecting blood donors with those in need. Register as a donor, find blood, and save lives.",
  keywords: ["blood donation", "রক্তদান", "donor", "blood request", "Bangladesh", "save lives"],
  authors: [{ name: "রক্তদান Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "রক্তদান - Blood Donation Platform",
    description: "Connecting blood donors with those in need. Every drop counts.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "রক্তদান - Blood Donation Platform",
    description: "Connecting blood donors with those in need. Every drop counts.",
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
