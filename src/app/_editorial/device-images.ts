// Imágenes de los aparatos de la portada. Mientras sean null se dibujan un
// celular y un portátil con CSS y la pantalla de la app en HTML (pesan casi
// nada y se ven nítidos). Para usar fotos: copia el archivo en
// public/editorial/ y pon aquí su ruta y su tamaño real en píxeles. La imagen
// reemplaza el aparato completo (marco incluido), así que debe venir recortada
// y con fondo transparente (PNG o WebP).

export type DeviceImage = { src: string; width: number; height: number; alt: string };

/** Celular del inicio, detrás del titular. Ej.: { src: "/editorial/celular.webp", width: 900, height: 1840, alt: "…" } */
export const PHONE_IMAGE: DeviceImage | null = null;

/** Portátil de «Al servicio de su negocio». */
export const LAPTOP_IMAGE: DeviceImage | null = null;
