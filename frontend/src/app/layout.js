import { Geist, Geist_Mono } from "next/font/google";


import Navbar from "@/components/navbar";
import "./globals.css";
import Footer from "@/components/shared/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata = {
  metadataBase: new URL("https://selaigor.vercel.app"),

  title: {
    default: "Selaigor | Women's & Kids' Clothing",
    template: "%s | Selaigor",
  },

  description:
    "Discover stylish clothing for women and kids at Selaigor. Explore beautiful outfits for every occasion.",

  applicationName: "Selaigor",

  openGraph: {
    title: "Selaigor | Women's & Kids' Clothing",
    description:
      "Discover stylish clothing for women and kids at Selaigor.",
    siteName: "Selaigor",
    type: "website",
  },
};


export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        {children}
        <Footer/>
      </body>
    </html>
  );
}
