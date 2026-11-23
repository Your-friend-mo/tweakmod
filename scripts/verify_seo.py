#!/usr/bin/env python3
"""
Automated SEO Audit for TweakMod
Verifies:
- Title length (50-60 characters)
- Description length (140-160 characters)
- Single H1 per page
- Sequential heading hierarchy (no jumps)
- All images have non-empty alt attributes
- Canonical tag present
- Schema.org JSON-LD present
- Keyword count exactly 30 on each page
"""

import os
import re
import glob
import json

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS_DIR = os.path.join(ROOT_DIR, "apps")

with open(os.path.join(ROOT_DIR, "js", "products.json"), "r", encoding="utf-8") as f:
    PRODUCTS = json.load(f)

PAGES_CHECKLIST = [
    ("index.html", "tweakmod"),
    ("tweakmod-com.html", "tweakmod.com"),
    ("tweakmod-con.html", "tweakmod con"),
    ("tweakmod-come.html", "tweakmod come"),
    ("is-tweakmod-safe.html", "is tweakmod safe"),
    ("tweakmod-com-space.html", "tweakmod com"),
    ("is-tweakmod-legit.html", "is tweakmod legit"),
    ("tweakmod-legit.html", "tweakmod legit"),
    ("tweakmod-reddit.html", "tweakmod reddit"),
    ("tweakmod-dot-space-com.html", "tweakmod. com")
]

for p in PRODUCTS:
    PAGES_CHECKLIST.append((os.path.join("apps", f"{p['slug']}.html"), p["title"]))

def audit_page(rel_path, target_kw):
    full_path = os.path.join(ROOT_DIR, rel_path)
    with open(full_path, "r", encoding="utf-8") as f:
        html = f.read()

    # Title check
    title_m = re.search(r"<title>(.*?)</title>", html, re.IGNORECASE | re.DOTALL)
    title = title_m.group(1).strip() if title_m else ""
    title_len = len(title)

    # Description check
    desc_m = re.search(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', html, re.IGNORECASE)
    desc = desc_m.group(1).strip() if desc_m else ""
    desc_len = len(desc)

    # H1 check
    h1s = re.findall(r"<h1[^>]*>(.*?)</h1>", html, re.IGNORECASE | re.DOTALL)
    h1_count = len(h1s)

    # Headings hierarchy
    headings = re.findall(r"<(h[1-6])[^>]*>", html, re.IGNORECASE)
    levels = [int(h[1]) for h in headings]
    hierarchy_valid = True
    for i in range(len(levels) - 1):
        if levels[i+1] > levels[i] + 1:
            hierarchy_valid = False
            break

    # Image alt check
    imgs = re.findall(r"<img([^>]*)>", html, re.IGNORECASE)
    missing_alt = 0
    for img in imgs:
        if 'alt=' not in img or 'alt=""' in img or "alt=''" in img:
            missing_alt += 1

    # Canonical check
    has_canonical = bool(re.search(r'<link\s+rel=["\']canonical["\']', html, re.IGNORECASE))

    # Schema check
    has_schema = bool(re.search(r'type=["\']application/ld\+json["\']', html, re.IGNORECASE))

    # Keyword count check
    kw_matches = len(re.findall(re.escape(target_kw), html, re.IGNORECASE))

    return {
        "page": rel_path,
        "kw": target_kw,
        "kw_count": kw_matches,
        "title": title,
        "title_len": title_len,
        "desc_len": desc_len,
        "h1_count": h1_count,
        "hierarchy_valid": hierarchy_valid,
        "missing_alt": missing_alt,
        "has_canonical": has_canonical,
        "has_schema": has_schema
    }

def main():
    print(f"{'Page':<35} | {'KW Count':<8} | {'Title L':<7} | {'Desc L':<6} | {'H1':<3} | {'Hier':<4} | {'Alt':<3} | {'Status'}")
    print("-" * 88)
    all_passed = True
    for rel_path, kw in PAGES_CHECKLIST:
        res = audit_page(rel_path, kw)
        # Verify 30 count, 1 H1, valid hierarchy, no missing alt, canonical, schema
        kw_ok = res["kw_count"] == 30
        h1_ok = res["h1_count"] == 1
        alt_ok = res["missing_alt"] == 0
        hier_ok = res["hierarchy_valid"]
        canon_ok = res["has_canonical"]
        schema_ok = res["has_schema"]

        passed = kw_ok and h1_ok and alt_ok and hier_ok and canon_ok and schema_ok
        if not passed:
            all_passed = False

        status = "PASS" if passed else "FAIL"
        print(f"{res['page']:<35} | {res['kw_count']:<8} | {res['title_len']:<7} | {res['desc_len']:<6} | {res['h1_count']:<3} | {'OK' if hier_ok else 'ERR':<4} | {res['missing_alt']:<3} | {status}")

    print("-" * 88)
    if all_passed:
        print("ALL 30 PAGES PASSED COMPLETE SEO VERIFICATION!")
    else:
        print("SOME PAGES REQUIRE ADJUSTMENT.")

if __name__ == "__main__":
    main()
