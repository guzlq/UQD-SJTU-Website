# Ultrafast Quantum Dynamics Group · SJTU

This bilingual static website is derived from the provided UQD-SJTU-Offline export.

## View locally
Open `index.html` (中文) or `en.html` (English) in a browser. No build, server, or sign-in is required. Keep `assets/`, `site.css`, and `site.js` together with the HTML files. External links require internet access.

| 中文 | English |
| --- | --- |
| index.html | en.html |
| research.html | research-en.html |
| team.html | team-en.html |
| publications.html | publications-en.html |
| teaching.html | teaching-en.html |
| contact.html | contact-en.html |

## V1
- Dedicated pages for every navigation destination
- Home page focused on the group introduction and navigation
- Shared page masthead, responsive navigation, and compact institutional footer
- Existing bilingual faculty profiles, research dialogs, 63 publications with filtering, and teaching demonstration preserved
- Author and topic links jump to the separate publications page with the correct filter

Original academic content and illustrations are preserved from the supplied export; institutional review should precede publication.

## V2
- Homepage now includes four recent publication cards, generated from the existing bilingual publication index.
- Each title opens the relevant filtered publication entry; the DOI link opens the original reference, and the section links to the complete bibliography.
- The hero is reduced in height to make recent work more visible at typical desktop screen sizes.
- Regenerate the homepage cards after editing the paper lists with `python3 scripts/update_home_publications.py`.
