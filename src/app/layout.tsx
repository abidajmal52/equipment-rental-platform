import type { Metadata } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import { SmsInboxDrawer } from "@/components/sms-inbox";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ধার — Equipment rental, with confidence",
  description:
    "বাংলাদেশে মানুষের কাছ থেকে নিরাপদে ক্যামেরা, টুলস ও প্রয়োজনীয় সরঞ্জাম ভাড়া নিন।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" data-scroll-behavior="smooth" className={`${hindSiliguri.variable} ${inter.variable}`}>
      <body>{children}<SmsInboxDrawer /></body>
    </html>
  );
}
