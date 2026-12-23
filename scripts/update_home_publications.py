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
LIMIT = 3
START = "    <!-- recent-publications:start -->"
END = "    <!-- recent-publications:end -->"

# Curated visual assets are keyed by DOI, not by their position on the homepage.
# Only include a figure after its source and article identity have been checked.
FIGURES = {
    "10.1103/qygr-6xcg": {
        "image": "assets/publications/photon-statistics-hust.png",
        "width": 835, "height": 547,
        "source": "https://news.hust.edu.cn/info/1003/59777.htm",
        "zh": {
            "alt": "经典与非经典探测光驱动的阿秒光电子干涉对比示意图",
            "caption": "不同光子统计的探测光使光电子干涉出现额外的时间延迟。",
            "credit": "研究示意图 · 华中科技大学新闻网，图 1",
        },
        "en": {
            "alt": "Comparison of attosecond photoelectron interferometry driven by classical and nonclassical probe light",
            "caption": "Photon statistics of the probe light introduce an additional delay in photoelectron interferometry.",
            "credit": "Research illustration · HUST News, Fig. 1",
        },
    },
    "10.1103/ggyg-2vr9": {
        "image": "assets/publications/spin-holography-fig1.jpg",
        "width": 1040, "height": 520,
        "source": "https://arxiv.org/pdf/2607.18118#page=5",
        "zh": {
            "alt": "He⁺ 与 Xe 的光电子动量分布及自旋极化纹理，比较 TDSE 与 CQSFA 计算结果",
            "caption": "对比 He⁺、Xe 的光电子动量分布和自旋纹理，展示 TDSE 与 CQSFA 计算所揭示的靶依赖性。",
            "credit": "论文原图 · Chen et al., Fig. 1 · © 2026 APS",
        },
        "en": {
            "alt": "Photoelectron momentum distributions and spin polarization textures for He⁺ and Xe from TDSE and CQSFA calculations",
            "caption": "TDSE and CQSFA momentum maps and spin textures reveal target-dependent polarization in He⁺ and Xe.",
            "credit": "Original figure · Chen et al., Fig. 1 · © 2026 APS",
        },
    },
}

# A clearly labeled typographic research preview is used when a verified
# original figure is not available. It is never presented as scientific data.
TOPICS = {
    "10.1103/7xrr-b367": {
        "formula": "VUV + MIR",
        "zh": "正交双色场中的多光子干涉",
        "en": "Multiphoton interference in orthogonal fields",
    },
}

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
        visual = FIGURES.get(row["doi"])
        description = row["brief"]
        if visual:
            assert (ROOT / visual["image"]).is_file(), f'Missing image for {row["doi"]}'
            labels = visual[language]
            imgpath = escape(visual["image"], quote=True)
            alt = escape(labels["alt"], quote=True)
            description = escape(labels["caption"])
            credit = escape(labels["credit"])
            source = escape(visual["source"], quote=True)
            enlarge = "点击查看大图" if zh else "View full-size figure"
            figure_html = f'''
            <figure class="recent-figure">
              <a class="recent-figure-image" href="{imgpath}" target="_blank" rel="noopener noreferrer" aria-label="{enlarge}: {alt}">
                <img src="{imgpath}" width="{visual["width"]}" height="{visual["height"]}" loading="lazy" decoding="async" alt="{alt}">
              </a>
              <figcaption>
                <a class="recent-figure-credit" href="{source}" target="_blank" rel="noopener noreferrer">{credit}<span aria-hidden="true"> ↗</span></a>
              </figcaption>
            </figure>'''
        else:
            topic = TOPICS.get(row["doi"])
            label = "研究主题 · 原图待补" if zh else "Research topic · Figure pending"
            if topic:
                topic_html = f'<strong lang="en">{escape(topic["formula"])}</strong><span>{escape(topic[language])}</span>'
            else:
                topic_html = f'<span>{row["brief"]}</span>'
                description = ""
            figure_html = f'''
            <div class="recent-figure recent-topic-preview">
              <div class="recent-topic-visual">{topic_html}</div>
              <p class="recent-figure-note">{label}</p>
            </div>'''
        journal = row["journal"].replace("Physical Review Letters", "Phys. Rev. Lett.").replace("Physical Review A", "Phys. Rev. A")
        author = re.sub(r"<[^>]+>", "", row["by"]).split(",", 1)[0].strip()
        authors = f"{escape(author)} et al." if "," in row["by"] else escape(author)
        cards.append(f'''          <article class="recent-paper">{figure_html}
            <div class="recent-paper-body">
            <div class="recent-journal" lang="en">{journal}</div>
            <h3 lang="en"><a href="{href}">{row["title"]}</a></h3>
            <p class="recent-authors" lang="en">{authors}</p>
            {f'<p class="recent-brief">{description}</p>' if description else ''}
            <div class="recent-actions">
              <a class="recent-detail" href="{href}">{detail}</a>
              <a class="recent-doi" href="{doiurl}" target="_blank" rel="noopener noreferrer" aria-label="{external}: {escape(row["doi"], quote=True)}">DOI<span aria-hidden="true">↗</span></a>
            </div>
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
