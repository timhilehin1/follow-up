# Wedding anniversary

**Who:** Married MAP members, and the leaders/admins who celebrate them.

**Problem:** Anniversary dates aren't recorded, so they pass unnoticed.

**Bet:** If we ask for the date at onboarding (`/new`) and give existing members a re-fill link (`/update-details`), leaders will be able to celebrate anniversaries on the day.

**Success signal:** X% of members with `relationship_status = 'married'` have `wedding_anniversary` saved within 4 weeks of sharing the update link. The target and baseline are still to be set. Get the baseline with:
`select count(*) from members where relationship_status = 'married';`

**Not doing:**
- Automatic SMS or email greetings to members
- Linking spouses
- An admin view of upcoming anniversaries (deferred). For now the existing day-before cron email will cover this once it's extended to anniversaries.

## Notes
- `wedding_anniversary` is stored as zero-padded `"MM/DD"` text, the same as `birthday`, so the birthday cron job can be reused with only the column name changed.
- No year is stored, so we can't say how many years someone has been married. This is an accepted trade-off.
