# Complete Add/Edit Member deployment

The source in this folder targets your existing external Node/MySQL API. No live database was modified in the development preview.

1. Back up the existing database in Plesk → Databases before deploying.
2. Upload this updated API folder, keeping your real `.env` unchanged. Install dependencies if necessary.
3. Stop the Node app while changing tables. In Plesk Node.js → Run script, run `setup:member-table`, then `setup:members` and `setup:gallery` if those features have not been set up. The main table is your existing `tbl_member`; do not re-import the structure-only dump over existing records. Setup checks all existing related ownership before rebinding any foreign key. It refuses missing or conflicting owners rather than assigning historical details/photos by matching ID alone. If it stops, keep the app stopped and provide the error for an explicit migration; do not disable foreign-key checks. DDL is not rolled back by MySQL: keep the backup. Setup is safe to rerun after success.
4. Restart the Node application, then upload the rebuilt website.
5. In Manage Tags, maintain education levels, categories, courses, boards/universities, community sects, years, and occupation types. Existing `Education` tags are reused for course choices; `EDUCATION_LEVEL` is a separate group. Use course `Category ID` to link a course to its course-category tag; uncategorized existing degrees remain searchable in every category. No invented university list or business categories are inserted.
6. Check Add/Edit Member with your real admin account. User ID is not entered: new admin members store `id_user=0` for now and `tbl_member.id` auto-generates. No login account is created or matched. Ordinary edits preserve existing account links even if a caller supplies `id_user`.

`GET /api/admin/members/options` dynamically reads active `tbl_tags` options. The public filter API is unchanged. `GET /api/admin/members/:id` includes `details`; POST/PUT save existing profile columns and related records together in a transaction. Related addresses/education/occupations also have independent authenticated read routes. Related writes intentionally go through the member transaction, not separate calls.

Existing profiles have no new address/education data until edited. Editing fetches all details; untouched existing profile columns are preserved. Saving the redesigned form requires Religion and complete permanent/current address information. Address line 2 stays optional. Changing Religion clears only religion-specific inputs. Same-address is re-applied on the server. Technical horoscope entry is intentionally deferred to Phase 2.

Tests use isolated fixtures, not live records. Run the API's `test` script and the website's `test` script. After deployment verify a tag addition appears, create with multiple education/occupation records, then reopen, update/remove one education record, and confirm the other record remains.

## Address & Location upgrade

Back up the database, upload the updated API keeping `.env`, stop the app, run `setup:addresses` in Plesk Node.js Run script, and restart. This checks existing ownership and adds only missing columns to `tbl_member_details` and `tbl_member_addresses`; no records or existing constraints are replaced. Fresh installations run `setup:members`, which includes the column upgrade. Upload the rebuilt website after the API upgrade.

Family residence, locality and same-ancestral-reference are stored in member details; permanent and different ancestral rows store separate privacy and location/visa fields. Existing working-address rows and IDs remain supported. Old records stay on legacy validation until the family controls are changed; NRI does not require Indian street/PIN fields. Full addresses are available only to authenticated administrators using the existing protected routes. Public profile projections continue to omit street/PIN/address rows: accepted-interest, explicit permission and premium decisions are not currently verified by the service, so no public address disclosure is granted.

No Indian PIN/village/block/sub-district dataset is available (owner confirmed). Indian location fields are explicitly manual; state/city use the existing country/state/city tables. PIN autocomplete and automatic hierarchy remain pending a real data source. No dummy location tables or values were introduced.
