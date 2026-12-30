# All-pages preview correction
- [x] Check every public, member, and admin page for rendering and navigation failures (public pages exercised on desktop/mobile; protected admin code reviewed and sign-in redirects exercised).
- [x] Correct shared service connection, legacy links, blank detail states, mobile content sizing, and mobile admin navigation without changing permissions or stored records.
- [x] Verify a real search and FAQ content readback; run 25 route regression tests.
- [ ] Verify signed-in member and admin actions — blocked by unavailable account access; permissions were preserved.
- [ ] Display original server-hosted photos — the service returns bare filenames without a working media address; existing records were not changed.

# Uploaded database admin correction
- [x] Replace demo admin pages with shared, schema-driven live record management and server-validated sign-in.
- [x] Prepare downloadable Node API updates for `matri_demo`, including database-backed roles and guarded table editing.
- [x] Run admin regression tests and inspect desktop/mobile views — 32 frontend tests and 19 Node tests passed; CRUD wiring verified with an isolated API fixture, not the live database.
- [ ] Verify deployed admin CRUD against the real database — requires deployment of the Node update and authorized account access.

# Cleaned Plesk deployment
- [x] Prepare refreshed same-origin website bundle with the corrected Node API and panel instructions.
- [x] Check live home and admin login rendering; API subdomain health reports a working database connection.
- [ ] Activate the refreshed package in Plesk — requires the owner's panel access; main-domain `/api/health` currently returns HTML.
- [ ] Confirm the intended database and signed-in admin records after deployment — requires private account access and the owner's database selection.

# Database-driven admin navigation
- [x] Load the admin desktop/mobile menu from the authenticated external API, preserving database ordering and groups.
- [x] Prepare updated Node source using existing menu/role permission tables without changing live records.
- [x] Test menu permissions, routing, failure recovery, and desktop/mobile navigation — 36 frontend tests, 24 Node tests, and isolated browser checks passed.
- [x] Deploy and verify with the owner's live admin account — owner confirmed the live admin sidebar loads its groups and items from the database (2026-12-24).

# Current uploaded API menu update
- [x] Add the database-driven menu endpoint to `api.v2vbandhan.com`, without replacing other API routes.
- [x] Validate admin roles against active position tags on login and each admin request.
- [x] Test the current API endpoint and package its source for Plesk — 12 Node and 36 frontend tests passed.
- [x] Verify the deployed menu with a live admin account — owner's live admin session shows the database-driven sidebar in the correct order and groups (2026-12-24).

# Menu-specific admin lists and forms
- [x] Map every supplied admin menu link to its correct titled list or direct-open Add form using one consistent shared design.
- [x] Apply validated list views for active/deleted users, primary/secondary menus, tag types, online registrations, local leads, and follow-ups.
- [x] Verify every menu destination, form opening, list filtering, and desktop/mobile rendering without changing live records — 26 browser destinations, 16 API tests, and 42 website tests passed.
- [x] Save the add, edit, soft-delete, and permanent-delete API handlers directly in `api.v2vbandhan.com/` and verify them with isolated request tests.
- [x] Upload the menu-specific API before the website — owner confirmed the Plesk upload on 2026-12-24; signed-in live record actions were not independently verified.

# Dedicated module pages and APIs
- [x] Replace the shared column-generated admin editor with 16 menu-backed module pages, explicit forms, validation, and view actions, plus a dedicated Contact Inquiries page.
- [x] Add separate frontend services and backend routes, controllers, and models for every existing admin module while keeping only the menu dynamic.
- [x] Preserve role checks, filtered menu destinations, legacy redirects, and consistent `{ success, data, message }` JSON responses.
- [x] Run focused API/frontend tests and browser checks — 27 API tests, 38 frontend tests, all 26 menu destinations, legacy redirects, mobile rendering, and representative add/edit/view/delete requests passed.
- [ ] Upload the dedicated API and website changes to Plesk, restart the API, and verify signed-in live CRUD — requires the owner's deployment and authorized account access.

# Database-named admin page URLs
- [x] Make every canonical admin route reproduce its stored `tbl_menu.link` filename and query string under `/admin`.
- [x] Redirect previous friendly admin URLs and verify all database-named pages in the browser — 27 API tests, 46 website tests, 26 direct URLs, and 26 legacy redirects passed.
- [ ] Upload the updated menu API and website, including the Plesk fallback rule, then verify direct live URLs — requires the owner's deployment.

# Extensionless admin links
- [x] Correct every admin destination and menu API mapping to extensionless stored links, preserving permissions and compatibility redirects.
- [x] Verify all menu destinations, old redirects, active menu groups, and regression tests — 29 API tests, 47 website tests, 26 direct pages, 26 friendly redirects, 26 PHP redirects, and menu highlighting/refresh passed using an isolated browser fixture.
- [ ] Verify the deployed extensionless menu — requires the owner to upload the API and website and restart the API in Plesk.

# Admin table design and pagination
- [x] Apply Bootstrap-style tables across all 17 admin lists with a default of 10 entries per page.
- [x] Verify pagination, search, form-only editing, and desktop/mobile rendering — 67 tests and isolated browser checks passed; live server verification requires website upload.

# Consistent professional admin layout
- [x] Establish an admin-only indigo design system and shared header, collapsible dynamic sidebar, mobile drawer, breadcrumbs, and footer.
- [x] Migrate dashboard, listings, forms, and record views to the common presentation while preserving APIs and module logic.
- [x] Verify all 26 menu destinations, sidebar controls, breadcrumbs, API-data presentation, ten-entry pagination, Flatpickr styling, and representative CRUD on isolated desktop/tablet/mobile checks.
- [x] Confirm notification and password-change scope — owner chose separate work after the layout.
- [ ] Define notifications and secure password-change requirements separately — awaits a follow-up scope decision, not part of this layout update.

- [ ] Verify the new admin layout with the live account after website upload — requires owner deployment and authorized access.

# Complete Add/Edit Member requirements
- [x] Implement tag-backed member options, related storage, transactions, and server validation in the current external API source.
- [x] Extend the existing member form with conditional community, horoscope, addresses, multiple education and occupation sections.
- [x] Test rules, API transactions, and desktop/mobile create/edit flows — 80 website and 41 API tests passed; browser checks used isolated fixtures, not live writes.
- [x] Deploy member API and run member tables/tag setup in Plesk — owner confirmed successful setup and API restart.
- [ ] Upload the member website changes and verify live Add/Edit saving — requires owner deployment and authorized account access.

# Member Photos & Gallery
- [x] Add dedicated gallery storage, authenticated APIs, decoded-image validation, and non-destructive setup in the external API folder.
- [x] Add member form tabs, upload previews/progress, image editing, main selection, ordering, and gallery views.
- [x] Test gallery rules, API permissions, and isolated desktop/mobile Add/Edit flows — 85 website tests, 48 API tests, gallery editing/reordering/deletion/retry checks, and public profile lightbox checks passed.
- [x] Deploy gallery API and run gallery setup in Plesk — owner confirmed the upload and that both setup scripts ran (2026-12-30).
- [ ] Upload the gallery website changes and verify live uploads — requires owner deployment and authorized account access.

# Main member table and hidden User ID
- [x] Use tbl_member for member lists, writes, related reads, gallery ownership, and public profile reads; new records use id_user=0 and edits preserve account links.
- [x] Provide a safe setup step for existing related-table foreign keys without deleting or blindly reassigning records.
- [x] Test Add/Edit, table selection, account-link preservation, and setup safety — 86 website tests, 53 API tests, and isolated desktop/mobile member/gallery flows passed; build OK.
- [x] Deploy the member-table API and run its setup in Plesk — owner confirmed the upload and that both setup scripts ran (2026-12-30).
- [ ] Upload the website and verify live member saving — requires owner deployment and authorized account access.

# Address & Location in Add/Edit Member
- [x] Extend residence/locality, ancestral roots, privacy and NRI fields without replacing other tabs or working-address records.
- [x] Add non-destructive address column upgrade and transactional API validation/readback.
- [x] Verify conditional fields, privacy, retained IDs, and desktop/mobile save/reopen using isolated data — 96 website tests, 32 member API tests and desktop/mobile browser workflows passed.
- [ ] Connect real Indian PIN/village/block/sub-district dataset — owner confirmed unavailable; real data source required, manual entry explicitly offered, no dummy locations.
- [ ] Deploy updated API, run address setup, upload website and verify live saving — requires owner Plesk/account access.

# PIN directory integration
- [x] Add authenticated PIN search, verified directory setup and server-side selection validation without replacing cities or members.
- [x] Integrate debounced permanent/ancestral autocomplete, field clearing and source-backed fill in Add/Edit Member.
- [x] Verify PIN rules, API authorization, and desktop/mobile save/reopen — 99 website tests and isolated browser workflows passed; member/PIN API tests passed.
- [x] Complete PIN directory setup on the live server — owner's 2026-12-30 run imported 157,069 unique post offices; 54 source rows still need explicit state matching and 1 non-Indian city row was left unchanged.
- [ ] Restart the API, upload the updated website if needed, and verify signed-in PIN lookup and member save/reopen — the directory is installed, but the running API still returned "Member not found" for PIN 828115 before this run; requires a restart and authorized access.
- [ ] Supply authentic block/sub-district hierarchy — not included in the postal directory snapshot; no fabricated mappings.

# PIN setup failure diagnostics
- [x] Separate missing India/states from conflicting city links, report exact IDs, and provide a read-only check without automatic record repair.
- [x] Verify focused PIN tests and script syntax — 18 PIN/address API tests passed, Node script syntax passed, application typecheck and build entry clean.
- [x] Limit the setup stop to cities linked to India; conflicts in other countries (owner's run showed city 163962 "tests", country 8, no state) are reported as a note and left unchanged.
- [x] Upload the updated API folder and rerun `setup:pincodes` — owner's run succeeded on 2026-12-30.

## Server errors on save (2026-12-30)
- [x] Add Member no longer fails when no photos are attached (empty photo list stored instead of NULL); same fix for Local Leads.
- [x] Blank required database fields now return a named "… is required" message instead of "Server error" on every form.
- [x] Add User requires Gender; blank dates keep the stored/default value.
- [x] Owner confirmed API upload and restart on 2026-12-30 at 05:53 UTC.
- [x] Recheck live API availability at 05:57 UTC — `/api/health` returned HTTP 200 with "API and database connected"; `/api/auth/me` and PIN lookup returned the expected unauthenticated HTTP 401 JSON, no longer HTML HTTP 500.
- [ ] Verify signed-in PIN lookup and Add Member save/reopen — requires authorized access; unauthenticated endpoint checks do not verify saving or PIN results.
- [x] Restore the project's Users model from the owner's uploaded live `users.js`, replacing the incorrect Tags copy; verify user list/detail/create/edit/delete targeting with isolated tests.

# Dedicated Add/Edit Website Page modules
- [x] Add separate editors and list links, rich text, publishing controls, SEO preview and image management.
- [x] Extend the existing Node page APIs with validation, secure uploads and non-destructive page-column setup.
- [x] Test page validation, preservation, uploads, navigation and desktop/mobile editor workflows — 106 website tests and 19 focused API tests passed; browser checks used isolated fixtures, not live records.
- [ ] Deploy updated API, run setup:pages and upload website; verify signed-in live saving — requires owner deployment and authorized access.

- [ ] Enable crawler-visible per-page SEO metadata — stored SEO fields are complete; the current single HTML-entry website needs a separately approved hosting/template change for crawler-specific tags.
