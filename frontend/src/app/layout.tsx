import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import ClientBody from "./ClientBody";
import Script from "next/script";
import Footer from "@/components/ui/footer";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Domaine Sonore - Le collectif de DJs montpelliérains",
  description: "Bienvenue sur le site officiel de Domaine Sonore, le collectif de DJs montpelliérains qui fait vibrer la scène électronique locale. Découvrez nos événements à venir, nos artistes talentueux et plongez dans l'univers unique de Domaine Sonore. Rejoignez-nous pour des soirées inoubliables où la musique et la passion se rencontrent.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${poppins.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <Script
          crossOrigin="anonymous"
          src="//unpkg.com/same-runtime/dist/index.global.js"
        />
      </head>
      <body suppressHydrationWarning className="antialiased font-poppins">
        <ClientBody>
          <div className="min-h-screen bg-black text-white overflow-hidden relative font-poppins">
            
            {children}
            <Footer />
          </div>
          </ClientBody>
      </body>
    </html>
  );
}
