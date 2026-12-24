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
    "10.1103/439q-t2h3": {
        "image": "assets/publications/aps-439q-t2h3-fig1.jpg",
        "width": 920, "height": 477,
        "source": "https://journals.aps.org/prd/abstract/10.1103/439q-t2h3",
        "zh": {
            "alt": "强电磁场中类轴子粒子衰变为自旋极化正负电子对的动力学示意图与能谱分布",
            "caption": "强电磁场中类轴子粒子衰变为正负电子对的自旋分辨动力学过程。",
            "credit": "论文原图 · Mao et al., Fig. 1 · © 2026 APS",
        },
        "en": {
            "alt": "Spin-resolved decay of axionlike particles into electron-positron pairs in strong electromagnetic fields",
            "caption": "Spin-resolved decay dynamics of axionlike particles into electron-positron pairs in strong fields.",
            "credit": "Original figure · Mao et al., Fig. 1 · © 2026 APS",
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
    "10.1103/7xrr-b367": {
        "image": "assets/publications/paper-3-aps-fig2.jpg",
        "width": 920, "height": 556,
        "source": "https://journals.aps.org/pra/abstract/10.1103/7xrr-b367",
        "zh": {
            "alt": "正交 VUV-MIR 双色场不同相对相位下的低能光电子二维动量分布",
            "caption": "调节正交 VUV-MIR 双色场的相对相位，可显著改变低能光电子动量分布的发射方向与不对称性。",
            "credit": "论文原图 · Zhou et al., Fig. 2 · © 2026 APS",
        },
        "en": {
            "alt": "Phase-dependent low-energy photoelectron momentum distributions in orthogonal VUV-MIR fields",
            "caption": "Varying the relative phase of orthogonal VUV-MIR fields steers the emission asymmetry of low-energy photoelectrons.",
            "credit": "Original figure · Zhou et al., Fig. 2 · © 2026 APS",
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
    more = "查看更多" if zh else "View more"
    more_label = f"查看全部 {len(records)} 篇论文" if zh else f"View all {len(records)} publications"
    external = "查看 DOI 原文" if zh else "Read via DOI"
    cards = []
    for row in records[:LIMIT]:
        target = f'{publication_page}?q={quote(row["doi"], safe="")}#{row["id"]}'
        href = escape(target, quote=True)
        doiurl = escape("https://doi.org/" + row["doi"], quote=True)
        visual = FIGURES.get(row["doi"])
        if visual:
            assert (ROOT / visual["image"]).is_file(), f'Missing image for {row["doi"]}'
            labels = visual[language]
            imgpath = escape(visual["image"], quote=True)
            alt = escape(labels["alt"], quote=True)
            credit = escape(labels["credit"])
            caption = escape(labels["caption"], quote=True)
            source = escape(visual["source"], quote=True)
            enlarge = "点击查看大图" if zh else "View full-size figure"
            figure_html = f'''
            <figure class="recent-figure">
              <a class="recent-figure-image" href="{imgpath}" target="_blank" rel="noopener noreferrer" aria-label="{enlarge}: {alt}">
                <img src="{imgpath}" width="{visual["width"]}" height="{visual["height"]}" loading="lazy" decoding="async" alt="{alt}">
              </a>
              <figcaption title="{caption}">
                <a class="recent-figure-credit" href="{source}" target="_blank" rel="noopener noreferrer">{credit}<span aria-hidden="true"> ↗</span></a>
              </figcaption>
            </figure>'''
        else:
            topic = TOPICS.get(row["doi"])
            label = "研究主题 · 原图待补" if zh else "Research topic · Figure pending"
            if topic:
                wave_svg = (
                    '<svg class="recent-topic-wave" aria-hidden="true" viewBox="0 0 360 220" preserveAspectRatio="none">'
                    '<defs><linearGradient id="uqd-w1" x1="0" y1="0" x2="1" y2="0">'
                    '<stop offset="0%" stop-color="#1162ce" stop-opacity="0"/>'
                    '<stop offset="50%" stop-color="#1162ce" stop-opacity=".35"/>'
                    '<stop offset="100%" stop-color="#1162ce" stop-opacity="0"/>'
                    '</linearGradient><linearGradient id="uqd-w2" x1="0" y1="0" x2="1" y2="0">'
                    '<stop offset="0%" stop-color="#38b6ff" stop-opacity="0"/>'
                    '<stop offset="50%" stop-color="#38b6ff" stop-opacity=".42"/>'
                    '<stop offset="100%" stop-color="#38b6ff" stop-opacity="0"/>'
                    '</linearGradient></defs>'
                    '<path d="M0 110 C45 45, 90 175, 135 110 C180 45, 225 175, 270 110 C315 45, 340 135, 360 110" fill="none" stroke="url(#uqd-w1)" stroke-width="2.2"/>'
                    '<path d="M0 110 C60 165, 120 55, 180 110 C240 165, 300 55, 360 110" fill="none" stroke="url(#uqd-w2)" stroke-width="1.8" stroke-dasharray="5 4"/>'
                    '</svg>'
                )
                topic_html = f'{wave_svg}<strong lang="en">{escape(topic["formula"])}</strong><span lang="en">{escape(topic["en"])}</span>'
            else:
                topic_html = f'<span>{row["brief"]}</span>'
            figure_html = f'''
            <div class="recent-figure recent-topic-preview">
              <div class="recent-topic-visual">{topic_html}</div>
              <p class="recent-figure-note">{label}</p>
            </div>'''
        journal = row["journal"].replace("Physical Review Letters", "Phys. Rev. Lett.").replace("Physical Review A", "Phys. Rev. A").replace("Physical Review D", "Phys. Rev. D")
        title_text = escape(re.sub(r"<[^>]+>", "", row["title"]), quote=True)
        cards.append(f'''          <article class="recent-paper">{figure_html}
            <div class="recent-paper-body">
              <h3 lang="en"><a href="{href}" title="{title_text}">{row["title"]}</a></h3>
              <a class="recent-journal" href="{doiurl}" target="_blank" rel="noopener noreferrer" aria-label="{external}: {escape(row["doi"], quote=True)}" lang="en">{journal}<span aria-hidden="true">↗</span></a>
            </div>
          </article>''')
    return f'''{START}
    <section id="recent-publications" class="recent-section" aria-labelledby="recent-heading">
      <div class="wrap">
        <div class="recent-header">
          <h2 id="recent-heading" class="heading">{heading}</h2>
          <a class="all-publications" href="{publication_page}" aria-label="{more_label}">{more}<span aria-hidden="true">+</span></a>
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
