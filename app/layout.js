import { Fredoka, Nunito, Space_Mono } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "El laboratorio del azar · Probabilidad y Estadística",
  description:
    "Cuaderno interactivo de Probabilidad y Estadística para 6º de primaria. Aprende con el patrón predigo → compruebo → entiendo.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "Laboratorio del azar",
    statusBarStyle: "default",
  },
};

export const viewport = {
  themeColor: "#6C4DF6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${fredoka.variable} ${nunito.variable} ${spaceMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
