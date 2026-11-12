import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

// Titulares: Bricolage Grotesque (con carácter). Texto y app: DM Sans (limpia
// y redonda). Ambas variables: todos los pesos en un solo archivo.
export const displayFont = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
export const textFont = DM_Sans({ subsets: ["latin"], variable: "--font-lp", display: "swap" });
