import { Instrument_Serif, Inter_Tight } from "next/font/google";

// Prueba editorial: grotesca apretada para todo (Inter Tight, variable) y una
// serif fina solo para el logo y algún acento (Instrument Serif).
export const edFont = Inter_Tight({ subsets: ["latin"], variable: "--font-ed", display: "swap" });
export const edSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-ed-serif", display: "swap" });
