import { v2 as cloudinary } from 'cloudinary'

// Server-side SDK config — uses secret credentials, never exposed to the browser
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export { cloudinary }

/**
 * Build a Cloudinary image URL from a public_id.
 * Optionally apply a transformation string (e.g. "w_800,q_auto,f_auto").
 * Safe to call on the client — only uses the public cloud name.
 */
export function cloudinaryUrl(
  publicId: string,
  transform = 'q_auto,f_auto'
): string {
  return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${transform}/${publicId}`
}
