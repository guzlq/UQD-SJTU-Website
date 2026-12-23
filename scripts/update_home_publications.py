#!/usr/bin/env python3
"""Refresh the bilingual homepage's publication previews from existing paper pages.

Run after changing the paper index. The homepage remains self-contained and
works when opened directly as a local HTML file (no runtime fetch).
"""
from html import escape
from pathlib import Path
import re
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
LIMIT = 4
START = "    <!-- recent-publications:start -->"
END = "    <!-- recent-publications:end -->"

def papers(source):
    entries = re.findall(r'<article\b[^>]*\bclass="paper"[^>]*>.*?</article>', source, re.S)
    rows = []
    for entry in entries:
        def extract(pattern):
            return re.search(pattern, entry, re.S).group(1).strip()
        rows.append({
            "id": extract(r'\bid="(paper-[^"]+)"'),
            "doi": extract(r'\bdata-doi="([^"]+)"'),
            "year": int(extract(r'\bdata-year="(\d+)"')),
            "journal": extract(r'<div class="journal">(.*?)</div>'),
            "title": extract(r'<h3[^>]*>\s*<a[^>]*>(.*?)</a>\s*</h3>'),
            "by": extract(r'<p class="by"[^>]*>(.*?)</p>'),
            "brief": extract(r'<p class="brief">(.*?)</p>'),
        })
    # Preserve the existing editorial order within each publication year.
    return sorted(rows, key=lambda row: -row["year"])


def render(records, publication_page, language):
    zh = language == "zh"
    heading = "近期论文" if zh else "Recent publications"
    subheading = '<span lang="en">Recent Publications</span>' if zh else ''
    more = f"查看全部 {len(records)} 篇论文" if zh else f"View all {len(records)} publications"
    detail = "论文详情" if zh else "Publication details"
    external = "查看 DOI 原文" if zh else "Read via DOI"
    cards = []
    for row in records[:LIMIT]:
        target = f'{publication_page}?q={quote(row["doi"], safe="")}#{row["id"]}'
        href = escape(target, quote=True)
        doiurl = escape("https://doi.org/" + row["doi"], quote=True)
        cards.append(f'''          <article class="recent-paper">
            <div class="recent-journal" lang="en">{row["journal"]}</div>
            <h3 lang="en"><a href="{href}">{row["title"]}</a></h3>
            <p class="recent-authors" lang="en">{row["by"]}</p>
            <p class="recent-brief">{row["brief"]}</p>
            <div class="recent-actions">
              <a class="recent-detail" href="{href}">{detail}</a>
              <a class="recent-doi" href="{doiurl}" target="_blank" rel="noopener noreferrer" aria-label="{external}: {escape(row["doi"], quote=True)}">DOI<span aria-hidden="true">↗</span></a>
            </div>
          </article>''')
    return f'''{START}
    <section id="recent-publications" class="recent-section" aria-labelledby="recent-heading">
      <div class="wrap">
        <div class="recent-header">
          <h2 id="recent-heading" class="heading">{heading}{subheading}</h2>
          <a class="all-publications" href="{publication_page}">{more}</a>
        </div>
        <div class="recent-grid">
{chr(10).join(cards)}
        </div>
      </div>
    </section>
{END}'''


def main():
    sources = {
        "zh": ("index.html", "publications.html"),
        "en": ("en.html", "publications-en.html"),
    }
    records = {lang: papers((ROOT / pubs).read_text()) for lang, (_, pubs) in sources.items()}
    assert len(records["zh"]) and [r["doi"] for r in records["zh"]] == [r["doi"] for r in records["en"]], "Publication indexes disagree"
    for lang, (homepage, pubs) in sources.items():
        path = ROOT / homepage
        text = path.read_text()
        section = render(records[lang], pubs, lang)
        if START in text:
            text = re.sub(re.escape(START) + r".*?" + re.escape(END), lambda _: section, text, flags=re.S)
        else:
            text = text.replace("  </main>", section + "\n  </main>", 1)
        path.write_text(text)
        print(f"{homepage}: {min(LIMIT, len(records[lang]))} recent papers of {len(records[lang])}")
if __name__ == "__main__":
    main()
