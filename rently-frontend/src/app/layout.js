import React from "react";
import { Rubik, Poppins } from "next/font/google";
import { AppProviders } from "@/providers/AppProviders";
import "./globals.css";

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-rubik",
  display: "swap"
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap"
});

export const metadata = {
  title: "Rently — Local Tool Rentals & Verified Home Services in Sri Lanka",
  description:
    "Rent quality power tools, cameras, and equipment or hire verified electricians, painters, and tree cutters near you with Escrow & QR handover protection."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${rubik.variable} ${poppins.variable}`}>
      <body className="min-h-screen bg-[#F7F4EF] text-[#1F2928] antialiased selection:bg-[#134E4A] selection:text-[#F7F4EF]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
