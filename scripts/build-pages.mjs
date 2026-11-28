import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseEnv } from 'node:util'
import { neon } from '@neondatabase/serverless'

const root = fileURLToPath(new URL('../', import.meta.url))
const stage = mkdtempSync(join(tmpdir(), 'blog-pages-'))
const privateRoutes = new Set(['src/app/admin', 'src/app/api', 'src/app/login', 'src/middleware.ts'])

try {
   const localEnv = join(root, '.env.local')
   const databaseUrl = process.env.NEON_DATABASE_URL ??
      (existsSync(localEnv) ? parseEnv(readFileSync(localEnv, 'utf8')).NEON_DATABASE_URL : undefined)
   if (!databaseUrl) throw new Error('NEON_DATABASE_URL is required to export the blog')

   // Use one database snapshot for the home page, route list, and post pages.
   const sql = neon(databaseUrl)
   const posts = await sql`
      SELECT title, date::text, slug, tags, markdown
      FROM public.posts
      ORDER BY posts.date DESC, slug
   `
   writeFileSync(join(stage, 'posts-snapshot.json'), JSON.stringify(posts), { mode: 0o600 })

   for (const entry of ['src', 'public', 'next.config.ts', 'package.json', 'package-lock.json', 'eslint.config.mjs', 'tsconfig.json']) {
      cpSync(join(root, entry), join(stage, entry), {
         recursive: true,
         filter: path => !privateRoutes.has(relative(root, path).replaceAll('\\', '/')),
      })
   }
   symlinkSync(join(root, 'node_modules'), join(stage, 'node_modules'), 'junction')

   const next = join(root, 'node_modules', 'next', 'dist', 'bin', 'next')
   const build = spawnSync(process.execPath, [next, 'build'], {
      cwd: stage,
      env: { ...process.env, BLOG_STATIC_EXPORT: '1' },
      stdio: 'inherit',
   })
   if (build.error) throw build.error
   if (build.status !== 0) {
      process.exitCode = build.status ?? 1
   } else {
      const exportedSite = join(stage, 'out')
      if (posts.length === 0) rmSync(join(exportedSite, 'blogs', '_empty'), { recursive: true, force: true })
      const output = join(root, 'out')
      rmSync(output, { recursive: true, force: true })
      cpSync(exportedSite, output, { recursive: true })
      console.log(`GitHub Pages export written to ${output}`)
   }
} finally {
   rmSync(stage, { recursive: true, force: true })
}
