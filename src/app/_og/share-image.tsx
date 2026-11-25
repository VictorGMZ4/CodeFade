import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteUrl } from "@/lib/site-url";

// Imagen que se ve al compartir un enlace en WhatsApp, Instagram o Facebook.
// Mismo tema que la portada: fondo pastel celeste, titular en Royal Imperial,
// la insignia celeste de la marca y dos esferas de vidrio a la derecha.
// Cada página llama a shareImage() desde su opengraph-image.tsx.

export const SHARE_SIZE = { width: 1200, height: 630 };
export const SHARE_TYPE = "image/png";

const INK = "#0b1b34";
const ACCENT = "#6fd0ff";
const ACCENT_INK = "#0070aa";

/** Royal Imperial, la misma fuente de los titulares de la web. */
const titleFont = readFile(join(process.cwd(), "src/app/_editorial/fonts/royal-imperial.ttf"));

/** Tamaño del titular según su largo, para que quepa en tres líneas. */
function titleSize(title: string) {
  if (title.length <= 18) return 140;
  if (title.length <= 30) return 120;
  if (title.length <= 44) return 100;
  return 84;
}

function Badge() {
  return (
    <div
      style={{
        display: "flex", alignItems: "center", justifyContent: "center", width: 88, height: 92,
        borderRadius: "22px 22px 44px 44px", color: "#061018",
        backgroundImage: "linear-gradient(180deg, #8fdcff, #6fd0ff 60%, #4fbff2)",
        boxShadow: "0 18px 30px -16px rgba(11, 27, 58, 0.6)",
      }}
    >
      <svg viewBox="0 0 100 100" width="52" height="52">
        <path d="M30 18H70a16 16 0 0 1 16 16V60a16 16 0 0 1-16 16H46L28 90V76A16 16 0 0 1 14 60V34A16 16 0 0 1 30 18Z" fill="#061018" />
        <circle cx="50" cy="36" r="7.5" fill={ACCENT} />
        <path d="M36 55l9 8 19-19" fill="none" stroke={ACCENT} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** Esfera de vidrio dibujada con degradados (borde claro y brillo arriba). */
function Sphere({ size, top, left }: { size: number; top: number; left: number }) {
  return (
    <div
      style={{
        position: "absolute", top, left, width: size, height: size, borderRadius: "50%",
        border: "2px solid rgba(255, 255, 255, 0.9)",
        backgroundImage: "radial-gradient(circle at 32% 26%, rgba(255,255,255,0.95), rgba(255,255,255,0.25) 26%, rgba(111,208,255,0.18) 58%, rgba(0,112,170,0.28) 100%)",
        boxShadow: "0 40px 80px -40px rgba(11, 27, 52, 0.45)",
      }}
    />
  );
}

export async function shareImage({ kicker, title }: { kicker: string; title: string }) {
  const host = siteUrl().host;
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between",
          width: "100%", height: "100%", padding: "56px 72px", color: INK, fontFamily: "Royal Imperial",
          backgroundImage:
            "radial-gradient(55% 60% at 88% 100%, rgba(111,208,255,0.55), rgba(111,208,255,0) 72%), radial-gradient(50% 50% at 8% 108%, rgba(165,186,255,0.45), rgba(165,186,255,0) 70%), linear-gradient(180deg, #f7fbfe 0%, #eef6fc 50%, #dceefb 100%)",
        }}
      >
        <Sphere size={300} top={70} left={830} />
        <Sphere size={180} top={330} left={1000} />
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Badge />
          <div style={{ display: "flex", fontSize: 46, letterSpacing: 1 }}>APPTUSERVICIO</div>
        </div>
        {/* Ancho limitado: el titular no pasa por encima de las esferas. */}
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 740 }}>
          <div style={{ display: "flex", fontSize: 38, color: ACCENT_INK, letterSpacing: 2, marginBottom: 16 }}>{kicker.toUpperCase()}</div>
          <div style={{ display: "flex", fontSize: titleSize(title), lineHeight: 0.92 }}>{title.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", fontSize: 34, color: ACCENT_INK, letterSpacing: 1 }}>{host}</div>
      </div>
    ),
    {
      ...SHARE_SIZE,
      fonts: [{ name: "Royal Imperial", data: await titleFont, style: "normal", weight: 400 }],
    },
  );
}
