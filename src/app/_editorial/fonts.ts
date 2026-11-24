import { IBM_Plex_Sans } from "next/font/google";
import localFont from "next/font/local";

// Tema editorial (portada, páginas públicas e ingreso).
// Textos: IBM Plex Sans 400 (normal y cursiva para detalles), 500 para botones
// y 600 para los formularios y plantillas que usan seminegrita.
export const edFont = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
