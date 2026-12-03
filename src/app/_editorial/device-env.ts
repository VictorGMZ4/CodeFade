// Detección de celulares lentos o con ahorro de datos, para dibujar las
// esferas de vidrio (glass-layer.tsx) con menos calidad. Solo en el navegador.

type NavigatorHints = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };

/** Memoria (GB) y núcleos desde los que un celular ya no se considera lento. */
const LOW_MEMORY_GB = 4;
const LOW_CORES = 4;

/** El ahorro de batería no se puede leer desde la web. */
export function isLiteDevice(mobile: boolean): boolean {
  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData) return true;
  if (window.matchMedia("(prefers-reduced-data: reduce)").matches) return true;
  if (!mobile) return false;
  const memory = nav.deviceMemory;
  const cores = nav.hardwareConcurrency;
  return (memory !== undefined && memory <= LOW_MEMORY_GB) || (cores > 0 && cores <= LOW_CORES);
}
