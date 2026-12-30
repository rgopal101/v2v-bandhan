# Website page editor deployment (Plesk)

1. Back up the existing database and keep your server `.env` and uploaded files.
2. Upload the changed `api.v2vbandhan.com` source, including page routes/controllers/models, validation/setup/image utilities, scripts, and package.json. Do not overwrite uploads or node_modules with empty folders.
3. In Plesk → Node.js, install dependencies (new: zod and sanitize-html).
4. Run `npm run setup:pages`. This only adds missing descriptive/SEO columns to existing tbl_pages; it does not replace the table or update existing records. Re-running it is safe. Incompatible existing column types stop setup for manual inspection.
5. Restart the Node application, then upload the updated website build to its usual web folder.
6. Open Pages List, Add Page, save a draft, reopen using Edit, upload a JPG/PNG/WebP, publish, and verify content/image readback. Existing Manage Page and website-pages/add links redirect to /admin/pages/add.

## Storage and security

New uploads: authenticated `POST /api/admin/website-pages/images`, multipart field `image`, maximum 5 MB. Extension, claimed type, actual decoded format, image dimensions/pixel limit and animation are checked. Content is decoded and re-encoded to WebP with a generated UUID filename. Images are read-only public resources via `/api/public/page-images/:filename`; private member images remain separate. Do not upload private files, including to drafts. Replace/remove changes the page reference, not the shared file, so another page using it is not broken. Unreferenced uploaded files are retained; no automatic deletion.

The uploads/pages directory (or PAGE_IMAGE_DIR) must persist across deployments and be writable by the Node application. In the default Node-app setup it is served by the API, not a public filesystem directory. If uploads fail, check directory ownership in Plesk; do not grant unrestricted permissions.

Existing bare image filenames are preserved. No legacy image base was confirmed, so the editor displays their filenames rather than guessing an address.

## SEO

All requested fields are stored against each page and returned by its single-page API; omitted fields on partial updates remain unchanged. The Google preview is illustrative, not a guarantee of Google's presentation. The existing site is a single HTML-entry React application: stored per-page SEO is not crawler-visible metadata. Per-page server-rendered/prerendered tags require a separate hosting/template change; none is silently introduced here.

## API

Existing list/create/detail/update/delete endpoints remain at `/api/admin/website-pages`. Create/update validate titles, slugs, Draft=0 / Published=1, lengths, and URL schemes; reject duplicate slugs; sanitize submitted changed HTML. An unrelated edit preserves legacy HTML unchanged. Public page reads remain limited to status=1. Existing authorization on the admin router is unchanged.
