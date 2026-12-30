<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Serve the uploaded React application through root `index.html` and `src/main.tsx`; standalone historical designs must not replace the application entry, so the preview matches the current upload.
- Forward development `/api` requests to the existing hosted API, not a nonexistent sandbox server; all public, member, and admin pages use the same service without changing its data or permissions.
- Keep legacy public URLs as redirects to current pages; uploaded links must not silently open blank content pages.
- Only admin navigation is schema-driven; each admin module has a dedicated page, explicit form, service, API route, controller, and model under the corresponding `src/` folders, with `/auth/me` validation because browser token presence is not authorization.
- Canonical admin routes mirror allowlisted `tbl_menu.link` values under `/admin`, including query strings, with friendly legacy URLs redirected, so database links and browser URLs stay identical.
- Deliver changes to the existing external Node/MySQL service as a source archive, not a sandbox server; derive roles from the separate permission and role-tag tables on each request.
- Ship deployments as an upload-ready Plesk bundle (built site in `dist`, Node app source, `.env.example`, panel guide) for the IONOS Plesk host, with the built site using the owner's confirmed external API base rather than assuming same-origin `/api` support.
- Public, member, and admin API clients share `src/lib/api-base.ts` so preview and production use the same configured service.

- Treat `api.v2vbandhan.com/` as the current external Node API source for updates; leave `backend/` historical unless explicitly requested, so deployment changes target the owner-selected application.

- All protected admin pages share the admin shell and scoped admin design tokens; preserve the public theme and keep menu data and account identity sourced from their existing authenticated API responses.

- Member extension tables have dedicated read routes/controllers/models; all related writes use the member create/update transaction to prevent partial profiles, while existing profile columns and unrelated modules remain unchanged.
- Member gallery files live outside the public web root in the existing external API; serve private images only through authenticated admin handlers and synchronize the main profile path in member-locked transactions to preserve privacy and a single main image.

- Member records and gallery ownership use `tbl_member.id`; related tables keep their existing `profile_id` columns with verified foreign-key rebinding, so generated member IDs never become account IDs or silently attach another profile’s details.

- Indian PIN locations use a dedicated authenticated API and verified directory import in the external API; preserve city/member IDs, refuse equivalent-table conflicts, and validate saved PIN/post-office/state combinations against database rows to prevent fabricated mappings.

- Dedicated website page editors use the existing external page service and additive tbl_pages columns; validate and sanitize new HTML and decode/re-encode public page uploads without touching member media, so legacy page data and member privacy stay intact.
