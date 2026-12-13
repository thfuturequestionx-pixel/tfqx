/**
 * Photos for the carousel beside the home hero. With no images the hero text takes the full width.
 * Put the files in public/ (e.g. public/hero/…) and list them here; `alt` describes the photo,
 * `caption` is shown under it.
 *
 * TODO(content): real TFQX photos (team at work, sessions), with permission from the people in them.
 * Never stock photos presented as TFQX.
 */
export type HeroImage = { src: string; alt: string; caption: string; width: number; height: number };

export const HERO_IMAGES: HeroImage[] = [];
