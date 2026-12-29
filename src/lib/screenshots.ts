import type { ImageMetadata } from "astro";

const files = import.meta.glob<ImageMetadata>("../assets/screenshots/*.webp", {
  eager: true,
  import: "default",
});

export function screenshot(name: string): ImageMetadata {
  const image = files[`../assets/screenshots/${name}.webp`];
  if (!image) throw new Error(`No screenshot named ${name}. Run pnpm sync:screenshots.`);
  return image;
}
