export type ImageSource = { src: string; width: number; height: number };

export type ImageEntry = {
  alt: string;
  /** Focal point in percent, used as object-position so crops keep the subject. */
  focal: [number, number];
  /** Largest landscape file. */
  large: ImageSource;
  /** Smaller landscape file for cards and phones. */
  small: ImageSource;
  /** Portrait crop for phone heroes. Hero images only. */
  mobile?: ImageSource;
};

export const objectPosition = (entry: ImageEntry) => `${entry.focal[0]}% ${entry.focal[1]}%`;

export const srcSet = (entry: ImageEntry) => `${entry.small.src} ${entry.small.width}w, ${entry.large.src} ${entry.large.width}w`;
