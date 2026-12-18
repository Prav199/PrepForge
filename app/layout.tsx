import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PrepAI — AI-Powered Placement Preparation & Career Management Platform",
  description:
    "Master your campus and off-campus placements with a deterministic 7-factor readiness score, 8-dimension ATS resume scanner, 5-tier DSA AI coach, and multi-turn voice/text mock interviews.",
  keywords: [
    "Placement Preparation",
    "DSA Practice",
    "Mock Interviews",
    "ATS Resume Analyzer",
    "College Career SaaS",
    "Skill Gap Matrix",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
