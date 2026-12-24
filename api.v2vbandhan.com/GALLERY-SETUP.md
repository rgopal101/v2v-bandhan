# Member photo gallery deployment

1. Back up the database and existing photo folders in Plesk.
2. Upload the updated `api.v2vbandhan.com` source. Keep the real `.env` and existing uploads; do not replace or delete them.
3. Use Plesk Node.js → NPM Install to install the new `multer` and `sharp` dependencies. Sharp needs a compatible current Node.js version (Node 22 recommended).
4. Stop the Node app. Run `setup:member-table` first to verify/rebind existing member-related ownership to `tbl_member.id`, then `setup:gallery` in Plesk Node.js → Run script. It creates `tbl_member_gallery` and imports existing photo path references from `tbl_member` without moving or deleting files. Safe to rerun. If ownership verification fails, do not bypass it: an explicit historical-record mapping is required. See `MEMBER-SETUP.md`.
5. Restart the Node app, then upload the updated built website.
6. Test Add Member with two photos, save, reopen Edit Member, change main image, crop/rotate an image, append a photo, reorder, and remove one. Save unrelated member details and verify the gallery survives. Check the member list, public search/detail pages, and private photo visibility.

## File storage and limits

New images are decoded and re-encoded to WebP with unique filenames in `uploads/members/<member ID>/` inside the Node app (or an absolute `MEMBER_IMAGE_DIR` override). This folder must be writable by the Node application and **must not be served as a public static directory or through Plesk's document root**. Preserve it during future deployments and include it in backups. Images are streamed through handlers that verify current member visibility or admin authentication; no public upload folder is mounted. Do not place the Node application folder inside the website document root.

Optional `.env` settings: `MEMBER_IMAGE_MAX_MB=5`, `MEMBER_IMAGE_MIN_DIMENSION=200`, `MEMBER_IMAGE_MAX_DIMENSION=6000`, `MEMBER_IMAGE_MAX_COUNT=20`. The website reads these configured restrictions from the API. Only JPG/JPEG, PNG, WEBP are accepted; MIME type, extension, decoded format, dimensions, size, and animation are checked. Animated files are not supported. The main photo is synchronized to the existing `profile_photo` column and a generated unique key prevents multiple main images for one member.

Gallery endpoints under `/api/admin/members/:id/gallery`: GET listing, POST upload (`images` multipart, optional `featuredIndex`), PUT `/:imageId` replacement (`image` multipart), PATCH `/:imageId/featured`, DELETE `/:imageId`, PUT `/order` (`ids` array), GET `/content/:filename` authenticated preview. Public managed images use `/api/public/member-images/:id/:filename` and require an active, non-deleted member with public photo privacy. Existing legacy filenames remain unchanged; original files with no working media address cannot be displayed until their original hosting path is restored. Never guess a media directory or erase old references.

New-member photos are selected and previewed before saving, then uploaded after the member record has an ID. If an upload fails, the form retains the created member ID and remaining photos so retrying cannot create a duplicate member. Existing gallery actions save immediately after their explicit action/confirmation; new selected photos upload with Save record. Gallery files are separate from unrelated member update payloads.
