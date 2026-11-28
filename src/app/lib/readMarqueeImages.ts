import 'server-only'
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'

export async function readMarqueeImages() {
   const filenames = await readdir(join(process.cwd(), 'public', 'images', 'marquee'))
   return filenames
      .filter(filename => /\.(jpg|jpeg|png|gif|svg|webp)$/i.test(filename))
      .map(filename => `/images/marquee/${filename}`)
}
