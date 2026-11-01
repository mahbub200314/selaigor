import { DM_Sans, Playfair_Display } from "next/font/google";


import Navbar from "@/components/navbar";
import "./globals.css";
import Footer from "@/components/shared/footer";
import FloatingButtons from "@/components/shared/WhatsAppButton";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
      className={`${dmSans.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        {children}
        <Footer/>
        <FloatingButtons />
      </body>
    </html>
  );
}
