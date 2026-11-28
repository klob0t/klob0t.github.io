# Hey

This is the source code for my blog page...

Please kindly visit it! (if you want).

This is also where I learned a lot of frontend development using Next.js.

## Deployment

The Vercel app hosts the admin editor at `/admin/submit`. Use the standard `npm run build` and configure `NEON_DATABASE_URL`, `BLOG_ADMIN_EMAIL`, `BLOG_ADMIN_PASSWORD`, and `BLOG_SESSION_SECRET` as server environment variables. Connect a public Vercel Blob store to provide `BLOB_READ_WRITE_TOKEN` for image uploads.

GitHub Pages serves the public portfolio and posts. `npm run build:pages` reads the posts from Neon and exports the public routes to `out/`. To publish at `klob0t.github.io`, use the `klob0t/klob0t.github.io` repository, select **GitHub Actions** as its Pages source, and add the build-only `NEON_DATABASE_URL` Actions secret. Use a database role with read access to `public.posts` for this build.

After publishing from the online editor, run the **Publish public site** workflow to refresh the public snapshot. Pushing to the Pages repository's `main` branch also runs the workflow.

---

Thank's to [Pokymon](https://github.com/Pokymon) for the .foo.ng domain! Get yours at [foo.ng](https://github.com/Pokymon/foo.ng)!
