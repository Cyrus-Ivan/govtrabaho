# Official CSC templates

The PDS workbooks the app's layouts are compiled from (`npm run layouts`), and that the Excel export
will patch. Copied unchanged from the project's verified template set; see `SHA256SUMS`.

| File            | Form                                      | Legal basis                          |
| --------------- | ----------------------------------------- | ------------------------------------ |
| `pds-2026.xlsx` | CS Form No. 212, Revised 2026             | CSC MC No. 05, s. 2026               |
| `pds-2025.xlsx` | CS Form No. 212, Revised 2025 (Annex H-1) | 2025 ORAOHRA, CSC MC No. 08, s. 2025 |
| `pds-2017.xlsx` | CS Form No. 212, Revised 2017             | 2017 ORAOHRA                         |

These are Philippine government works. Under RA 8293 §176 no copyright subsists in them. They are
**not** covered by this repository's MIT license.

Before each release, compare them with the copies on csc.gov.ph. If a template changes, replace the
file, update `SHA256SUMS` (`sha256sum pds-*.xlsx > SHA256SUMS`), run `npm run layouts`, and review
the layout and cell-map tests.
