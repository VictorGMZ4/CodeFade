import { IBM_Plex_Sans } from "next/font/google";
import localFont from "next/font/local";

// Prueba editorial.
// Textos: IBM Plex Sans 400 (normal y cursiva para detalles) y 500 para botones.
export const edFont = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-ed",
  display: "swap",
});

// Títulos: Royal Imperial (Blankids Studio), archivo local entregado por el
// usuario. Ojo: revisar la licencia de uso comercial antes de publicar.
export const edTitle = localFont({
  src: "./fonts/royal-imperial.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-ed-title",
  display: "swap",
  fallback: ["Georgia", "serif"],
});
