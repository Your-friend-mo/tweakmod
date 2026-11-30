import urllib.request
import re

pages = [
    ('/tweakmod-com.html', 'tweakmod.com'),
    ('/is-tweakmod-safe.html', 'is tweakmod safe'),
    ('/apps/roblox-mod-apk.html', 'roblox mod apk'),
    ('/top-apps.html', 'top apps'),
    ('/trending-games.html', 'trending games')
]

for p, kw in pages:
    url = f'https://tweakmod-dfw.pages.dev{p}'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as resp:
        html = resp.read().decode('utf-8')
        matches = len(re.findall(re.escape(kw), html, re.IGNORECASE))
        print(f'{p}: Status={resp.status}, Keyword="{kw}", Matches={matches}')
