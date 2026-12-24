# Complete Add/Edit Member deployment

The source in this folder targets your existing external Node/MySQL API. No live database was modified in the development preview.

1. Back up the existing database in Plesk → Databases before deploying.
2. Upload this updated API folder, keeping your real `.env` unchanged. Install dependencies if necessary.
3. In Plesk Node.js → Run script, run `setup:members` once. This checks the existing profile/tag schema, creates only four member-related tables, and inserts missing tag types/options without deleting or renaming existing records. DDL is not rolled back by MySQL: keep the backup. It is safe to rerun after successful setup.
4. Restart the Node application, then upload the rebuilt website.
5. In Manage Tags, maintain education levels, categories, courses, boards/universities, community sects, years, and occupation types. Existing `Education` tags are reused for course choices; `EDUCATION_LEVEL` is a separate group. Use course `Category ID` to link a course to its course-category tag; uncategorized existing degrees remain searchable in every category. No invented university list or business categories are inserted.
6. Check Add/Edit Member with your real admin account. Required User ID remains a relationship field; the member record ID is auto-generated and never entered.

`GET /api/admin/members/options` dynamically reads active `tbl_tags` options. The public filter API is unchanged. `GET /api/admin/members/:id` includes `details`; POST/PUT save existing profile columns and related records together in a transaction. Related addresses/education/occupations also have independent authenticated read routes. Related writes intentionally go through the member transaction, not separate calls.

Existing profiles have no new address/education data until edited. Editing fetches all details; untouched existing profile columns are preserved. Saving the redesigned form requires Religion and complete permanent/current address information. Address line 2 stays optional. Changing Religion clears only religion-specific inputs. Same-address is re-applied on the server. Technical horoscope entry is intentionally deferred to Phase 2.

Tests use isolated fixtures, not live records. Run the API's `test` script and the website's `test` script. After deployment verify a tag addition appears, create with multiple education/occupation records, then reopen, update/remove one education record, and confirm the other record remains.
