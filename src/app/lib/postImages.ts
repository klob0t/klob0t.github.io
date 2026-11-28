// Leave space for the multipart request around the image on Vercel.
export const maxPostImageBytes = 4 * 1024 * 1024

export const postImageExtensions: Readonly<Record<string, string>> = {
   'image/jpeg': 'jpg',
   'image/png': 'png',
   'image/gif': 'gif',
   'image/webp': 'webp',
}
