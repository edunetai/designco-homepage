import urllib.request, re, os

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
url = ("https://fonts.googleapis.com/css2?"
       "family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600"
       "&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap")

os.makedirs("fonts", exist_ok=True)
req = urllib.request.Request(url, headers={"User-Agent": UA})
css = urllib.request.urlopen(req).read().decode()

urls = sorted(set(re.findall(r"url\((https://[^)]+)\)", css)))
print("font files:", len(urls))
for i, u in enumerate(urls):
    fname = f"f{i}.woff2"
    data = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA})).read()
    with open(f"fonts/{fname}", "wb") as f:
        f.write(data)
    css = css.replace(u, fname)
    print(f"  {fname}: {len(data)} bytes")

with open("fonts.css", "w") as f:
    f.write(css)
print("fonts.css written,", len(css), "bytes")