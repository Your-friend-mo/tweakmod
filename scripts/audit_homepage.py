import re
from bs4 import BeautifulSoup

with open(r'c:\Users\m\Documents\tweakmod\index.html', 'r', encoding='utf-8') as f:
    html = f.read()

tests = [
    ("1. tweakmod (standalone)", r'\btweakmod\b(?!\.com|\s+con\b|\s+come\b|\s+safe\b|\s+com\b|\s+legit\b|\s+reddit\b|\.\s+com\b)', 15),
    ("2. tweakmod.com", r'tweakmod\.com', 12),
    ("3. tweakmod con", r'\btweakmod con\b', 12),
    ("4. tweakmod come", r'\btweakmod come\b', 12),
    ("5. is tweakmod safe", r'\bis tweakmod safe\b', 12),
    ("6. tweakmod com", r'\btweakmod com\b', 12),
    ("7. is tweakmod legit", r'\bis tweakmod legit\b', 12),
    ("8. tweakmod legit", r'\btweakmod legit\b', 12),
    ("9. tweakmod reddit", r'\btweakmod reddit\b', 12),
    ("10. tweakmod. com", r'tweakmod\.\s+com', 12),
]

print("=== VERIFYING COUNTS OF DIRECT DISK index.html ===")
all_pass = True
for name, pat, expected in tests:
    matches = re.findall(pat, html, re.I)
    actual = len(matches)
    status = "PASS" if actual == expected else "FAIL"
    if status == "FAIL":
        all_pass = False
    print(f"[{status}] {name:<26}: Expected={expected}, Actual={actual}")

# Check SEO structure
title_m = re.search(r"<title>(.*?)</title>", html, re.I)
title = title_m.group(1) if title_m else ""

desc_m = re.search(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', html, re.I)
desc = desc_m.group(1) if desc_m else ""

h1s = re.findall(r"<h1[^>]*>(.*?)</h1>", html, re.I)
headings = re.findall(r"<(h[1-6])[^>]*>", html, re.I)
levels = [int(h[1]) for h in headings]
hierarchy_valid = True
for i in range(len(levels) - 1):
    if levels[i+1] > levels[i] + 1:
        hierarchy_valid = False
        break

imgs = re.findall(r"<img([^>]*)>", html, re.I)
missing_alt = sum(1 for img in imgs if 'alt=' not in img or 'alt=""' in img or "alt=''" in img)

soup = BeautifulSoup(html, 'html.parser')
for s in soup(['script', 'style', 'noscript']):
    s.decompose()
text = soup.get_text()
words = re.findall(r'\b[a-zA-Z0-9_\-\.]+\b', text)
word_count = len(words)

print("\n=== SEO STRUCTURE AUDIT ===")
print(f"Title: '{title}' (length: {len(title)})")
print(f"Description: '{desc}' (length: {len(desc)})")
print(f"H1 count: {len(h1s)}")
print(f"Heading hierarchy valid: {hierarchy_valid}")
print(f"Missing image alt attributes: {missing_alt}")
print(f"Total visible words: {word_count}")

phrase = "This is the best website for games and stuff like that"
print(f"Middle section required phrase present: {phrase in html}")
