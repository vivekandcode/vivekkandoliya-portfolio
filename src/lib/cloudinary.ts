const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;

/** Optimised delivery URL: auto format + quality, resized to `width`. */
export const img = (publicId: string, width = 800) =>
  `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,w_${width}/${publicId}`;
