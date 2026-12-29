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

## V3
- Two of the recent-paper cards have locally stored, clickable research visuals with bilingual captions and direct source links.
- Spin holography: unchanged figure content cropped from the original Figure 1 on page 5 of [the article PDF](https://arxiv.org/pdf/2607.18118#page=5), Chen et al., Phys. Rev. A 114, 043105 (2026), © 2026 APS.
- Photon statistics: [HUST's official research-news illustration](https://news.hust.edu.cn/info/1003/59777.htm), labeled as a research illustration (not asserted to be a figure from the PRL article).
- Curated image metadata lives in `FIGURES` in the homepage generation script. Other cards retain their abstracts and DOI links until verified paper figures are available. Check author/publisher reuse permission before public deployment.

## V4
- Show only the three most recent papers on the bilingual homepage, with a three-column layout on desktops, two columns on tablets and one on phones.
- A 16:10 media field, compact paper details, and aligned card actions preserve the complete figures without stretching or clipping.
- The third paper has a clearly labeled topic preview rather than an invented research figure. All 63 original entries remain on the publications page.

## V5
- Use a research-news tile layout: three evenly sized cards, a 3:2 research graphic field, and a compact deep-blue headline panel with English paper titles and linked journal references.
- Image credits remain visible, and the original graphic still opens at full size. Desktop headlines use up to three lines; their full titles and paper details are available via hover and the title link.
- The third tile retains an explicitly labelled text-based research topic until its original result figure is supplied.

## V6
- Expanded the bilingual Research Team pages (`team.html`, `team-en.html`) with 17 additional members organized into dedicated sections: Visiting Scholars (1), Graduate Students (2), Former Postdoctoral Fellows (2), and Alumni (12 PhD & Master graduates, reverse-chronological).
- Processed and stored all 17 member portraits under `assets/members/` as uniformly cropped 4:5 progressive JPEGs, displayed in a clean borderless 6-column academic roster with a native `<dialog>` portrait preview lightbox (`site.js`) and section anchor navigation.
- Streamlined the bilingual homepage hero (`index.html`, `en.html`) by removing the redundant faculty byline above the main title, added a subtle dual-wave SVG backdrop for text-only recent publication tiles (`scripts/update_home_publications.py`), and refined glassmorphic navigation, card elevation, and teaching/research styling across `site.css`.

## V7
- Redesigned `publications.html` and `publications-en.html` in the APS *Physical Review Letters* featured editorial layout: two-column rows with a 4:3 result-figure thumbnail (or understated year/journal monograph plate where no figure is attached), uppercase topic/year kicker, underlined blue article title, summary, and left-bordered citation block with authors, linked journal reference, DOI, citation copy, and a native `<dialog>` full-size figure lightbox (`site.js`).
- Added 47 verified key result figures under `assets/publications/` (2.6 MB total), covering all 44 APS papers (*PRL*, *PRA*, *PRR*) plus open-access *Light: Science & Applications*, *Advanced Photonics*, and *Nature Communications* articles.
- Completed the third recent-publication tile on the bilingual homepage (`index.html`, `en.html`, `scripts/update_home_publications.py`) with the official APS Figure 2 for `10.1103/7xrr-b367`. Check author/publisher reuse permissions before public deployment.

## V8
- Added 12 additional current group members to `team.html` and `team-en.html` with optimized 4:5 portraits in `assets/members/`, expanding the team roster to 32 members across 7 sections: Faculty (3), Postdoctoral Fellows (4), Visiting Scholars (1), Graduate Students (8, ordered by cohort year 2021–2026), Undergraduate Students (2), Former Postdoctoral Fellows (2), and Alumni (12).
- Streamlined inner page banners across all bilingual pages by removing the redundant group-name pill and team anchor button bar, and removed repeated role labels beneath Postdoctoral Fellows, Visiting Scholars, and Former Postdoctoral Fellows portraits.

## V9
- Curated `publications.html` and `publications-en.html` to 44 peer-reviewed journal papers (2018–2026) with group faculty (Feng He, Yang Li, Pei-Lun He) as senior/last author, including 26 newly added 2018–2026 articles verified via ORCID/Crossref with bilingual summaries and 41 official APS / Nature Portfolio / IOPscience / arXiv result figures under `assets/publications/` (2.0 MB total).
- Synchronized faculty paper counts across `team.html`, `team-en.html`, `publications.html`, and `publications-en.html` (44 total: Feng He 41, Yang Li 16, Pei-Lun He 5), updated the year filter to 2018–2026, and refreshed the bilingual homepage (`index.html`, `en.html`) with the three newest 2026 senior-author papers and their official APS figures.

## V10
- Simplified the bilingual publications UI (`publications.html`, `publications-en.html`, `site.js`) by removing the scope paragraph, author tab filter bar, group-coauthorship checkbox, inline figure credit captions beneath thumbnails, and trailing year suffix on topic kickers (while preserving `?author=` URL filtering from team links and source attribution inside the full-size figure lightbox).
- Removed numeric paper counts from the faculty "Papers / 代表论文" links on `team.html` and `team-en.html`.

## V11
- Redesigned `research.html` and `research-en.html` into a concise 4-pillar editorial layout (`site.css`): Attosecond Electron Dynamics & Ab Initio Many-Electron Theory, Strong-Field Ionization / Coherent Control & Spin Holography, Ultrafast Molecular Dynamics & High-Order Harmonics, and Strong-Field QED & Beyond-Dipole Physics, each paired with a published figure from the group's work and direct links to the filtered publications list.
- Simplified Prof. Feng He's title on `team.html` and `team-en.html` to `教授` / `Professor`.

## V12
- Redesigned `teaching.html` and `teaching-en.html` into a pure-white academic editorial layout matching the rest of the site (`site.css`), featuring two left-bordered course columns (`PH254 Quantum Mechanics I` and `PH364 Quantum Mechanics II`) and a light scientific-instrument panel for interactive demonstrations.
- Expanded the Interactive Physics Labs (`site.js`, `teaching.html`, `teaching-en.html`) into a 3-tab panel: `01 · Rectangular Barrier` (exact transmission probability $T(E)$ and analytical formula dialog), `02 · Wave-Packet Beating` (1D infinite square-well two-state superposition $|\psi(x,t)|^2$ with live expectation $\langle x\rangle/L$ and play/pause animation), and `03 · Strong-Field Barrier` (laser-tilted soft-core Coulomb potential with shaded tunneling barrier, Keldysh parameter $\gamma$ at 800 nm, peak intensity, and multiphoton / tunneling / over-the-barrier regime indicator).
- Upgraded all formulas, variables, SVG axis annotations, and analytical equations on the teaching pages to native HTML5 MathML (`<math>`) styled with serif math fonts (`STIX Two Math` / `Latin Modern Math` / `Cambria Math`) with zero external CDN dependencies.

## V13
- Removed `超快量子动力学研究组` from the bilingual homepage hero (`index.html`, `en.html`), keeping `Ultrafast Quantum Dynamics Group` as the primary hero heading.
- Redesigned `contact.html` and `contact-en.html` (`site.css`) into a pure-white stacked academic editorial layout matching the rest of the site: a full-width hairline-divided Faculty Contacts list above a full-width Mailing Address section with left-accented address and telephone blocks.

## V14
- Updated `team.html` and `team-en.html`: corrected Xiangyu Lu's Chinese name to `陆翔宇`, and expanded the Alumni section to 14 members by adding `何沛伦` (`Pei-Lun He`, Ph.D. 2020) and `李鲁宁` (`Luning Li`, Ph.D. 2017) with a minimalist academic vector avatar placeholder (`assets/members/avatar-placeholder.svg`).
- Synchronized Yang Li's title on `contact.html` and `contact-en.html` to `副研究员` / `Associate Research Fellow` to match the team roster.

## V15
- Expanded `publications.html` and `publications-en.html` from 2018–2026 (44 papers) to **2010–2026 (95 peer-reviewed journal papers)** covering senior/last-author works by Feng He, Yang Li, and Pei-Lun He as well as first-author papers by faculty and SJTU/co-authored group members (`feng-he`: 79, `yang-li`: 23, `pei-lun-he`: 19), verified via ORCID, OpenAlex, and Crossref.
- Expanded the year filter dropdown to `2026–2010`, updated homepage publication totals (`index.html`, `en.html`), aligned `Lu-Ning Li`'s published English name on `team.html` and `team-en.html`, and attached 38 additional official result figures under `assets/publications/` (reaching **79 / 95 papers** with original figures, 3.3 MB total, zero orphaned assets).
- Prepared the repository for direct static deployment on GitHub Pages by adding `.nojekyll` and `.gitignore`.

## V16
- Achieved **100% official figure coverage (91 / 91 papers)** across `publications.html` and `publications-en.html` (4.38 MB total under `assets/publications/`, zero missing or unused assets): removed the 4 *Acta Physica Sinica* entries, added the official workflow diagram for `QPC-TDSE` (`10.1016/j.cpc.2023.108787`), and extracted high-resolution Figure 1 graphics from the remaining 11 journal PDFs (*J. Phys. Chem. A*, *Opt. Express*, *J. Opt. Soc. Am. B*, *Phys. Scr.*, *J. Mod. Opt.*).
- Synchronized total publication counts to 91 on `index.html` and `en.html`.

## V17
- Consolidated `research.html` and `research-en.html` into three orthogonal, non-overlapping research pillars aligned with the group's core physics and faculty expertise: **Strong-Field Atomic & Molecular Physics** (`strong-field`), **Many-Electron Dynamics & Ab Initio Methods** (`many-electron`), and **Beyond-Dipole Physics & Strong-Field QED** (`qed`), paired with three flagship published figures (*Light: Sci. Appl.* 2023, *Light: Sci. Appl.* 2026, *Nat. Commun.* 2025) and bilingual eyebrows without duplicate English headers.
- Reclassified all 91 papers and synchronized `#topic-filter` dropdowns and paper kickers across `publications.html` and `publications-en.html` so each research pillar links 1-to-1 with its publication filter (`strong-field`: 80, `many-electron`: 19, `qed`: 13).

## V18
- Removed the bottom copyright/disclaimer row (`.fine`) from the site footer across all 12 bilingual HTML pages and balanced `.site-footer` vertical spacing in `site.css`.

## V19
- Redesigned `contact.html` and `contact-en.html` (`site.css`) into a balanced two-column layout: a faculty contact directory on the left featuring 4:5 portraits, aligned research directions, office room numbers, clickable emails, and copy buttons, paired with a quiet light-slate sidebar on the right for the mailing address, telephone, and prospective member inquiries.

## V20
- Simplified the recent publication cards on the bilingual homepage (`index.html`, `en.html`, `site.css`, `scripts/update_home_publications.py`) by removing the inline figure credit captions beneath the thumbnails and the `↗` arrow on journal citations, while fixing nested `<a>` markup so journal references align cleanly on a single line at the bottom right of each card.

## V21
- Streamlined the inline action links across all 91 entries on `publications.html` and `publications-en.html`: shortened `阅读原文 (DOI) ↗` / `Read article (DOI) ↗` to `阅读原文 ↗` / `Read article ↗` and removed the redundant `查看结果图` / `View figure` text button (clicking any thumbnail still opens the full-size figure preview lightbox).

## V22
- Removed the 2010 year cutoff on `publications.html` and `publications-en.html` while keeping the faculty/group-member authorship criteria, adding 12 pre-2010 journal papers (**2003–2026, 103 papers total**), expanding the `#year-filter` dropdown through `2003`, updating homepage total counts, and adding 3 official APS figures under `assets/publications/` (94 / 103 papers with original figures; remaining 9 older 2003–2009 subscription-journal papers display understated `.paper-monograph` plates).
- Added Prof. Feng He's real 2D TDSE electron wave-packet simulation (`assets/hero-tdse.webp`, 574 KB, recolored to a deep-navy / electric-blue / cyan / warm-gold scientific palette) to the bilingual homepage hero (`index.html`, `en.html`, `site.css`, `site.js`) with radial edge feathering, `screen` blending, and a minimalist bottom-right pause/play toggle that respects `prefers-reduced-motion`.
- Replaced the hero and inner-page banner background across all 12 bilingual pages (`index.html`, `en.html`, `site.css`) with a unified custom deep-navy ultrafast optical wavefield backdrop (`assets/hero-bg.jpg`, 83 KB).

## V23
- Achieved **100% official figure coverage (103 / 103 papers, 2003–2026)** across `publications.html` and `publications-en.html` by extracting and attaching crisp published result figures for all 9 remaining 2003–2009 journal articles (*Chin. Phys. B*, *J. Phys. B*, *Opt. Lett.*, *Phys. Plasmas*, *Commun. Theor. Phys.*, *Plasma Sci. Technol.*, *Phys. Rev. E*).
- Slowed the homepage 2D TDSE electron wave-packet animation (`assets/hero-tdse.webp`) by ~1.75× while increasing frame density (124 frames at 72 ms/frame, ~8.9 s smooth loop) for a calmer, more legible visual pace.

## V24
- Updated `team.html` and `team-en.html`: corrected Yi-Jia Mao's cohort badge and portrait preview metadata to `2022 级博士` / `PhD Student · 2022`, and moved the Visiting Scholars (`访问学者`) section down to immediately precede Alumni (`往届毕业生`).
