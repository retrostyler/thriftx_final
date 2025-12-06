import "./globals.css";
import localFont from "next/font/local";
import AccessComponent from "./AccessComponent";
import GoogleAnalytics from "@/components/GoogleAnalytics";

const anton = localFont({
  src: "../app/fonts/Anton/Anton-Regular.ttf",
  weight: "400",
  style: "normal",
  display: "swap",
});

const poppins = localFont({
  src: [
    { path: "../app/fonts/Poppins/Poppins-Regular.ttf", weight: "400", style: "normal" },
    { path: "../app/fonts/Poppins/Poppins-Bold.ttf", weight: "700", style: "normal" },
  ],
  display: "swap",
});

const sansation = localFont({
  src: "../app/fonts/Sansation/Sansation-Regular.ttf",
  weight: "400",
  style: "normal",
  display: "swap",
});

export const metadata = {
  title: "ThriftX",
  description:
    "ThriftX - Your trusted sustainable fashion marketplace for buying and selling amazing pre-loved fashion pieces.",
};

export default function RootLayout({ children }) {
  const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en" className={`${anton.className} ${sansation.className}`} suppressHydrationWarning>
      <head>
        {GA_ID && <GoogleAnalytics GA_ID={GA_ID} />}
      </head>
      <body>
        <AccessComponent>{children}</AccessComponent>
      </body>
    </html>
  );
}
