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
