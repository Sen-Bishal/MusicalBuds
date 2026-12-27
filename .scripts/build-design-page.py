"""Builds a shareable HTML page from the system design report. Usage: python .scripts/build-design-page.py OUT_DIR"""
import re, shutil, sys
from pathlib import Path
import markdown

root = Path(__file__).resolve().parent.parent / '.report'
out = Path(sys.argv[1]); (out / 'diagrams').mkdir(parents=True, exist_ok=True)
md = (root / '2026-12-27-report-system-design.md').read_text(encoding='utf8')
for f in (root / 'diagrams').glob('*.svg'):
    shutil.copy(f, out / 'diagrams' / f.name)
body = markdown.markdown(md, extensions=['tables', 'toc', 'sane_lists'])

def fig(m):
    alt, src = re.search(r'alt="([^"]*)"', m[0])[1], re.search(r'src="([^"]*)"', m[0])[1]
    w = int(float(re.search(r'viewBox="[\d.-]+ [\d.-]+ ([\d.]+)', (root / src).read_text(encoding='utf8'))[1]))
    return f'<figure class="scroll" tabindex="0"><img src="{src}" alt="{alt}" style="width:{round(w * 1.25)}px;min-width:{min(w, 640)}px"></figure>'
body = re.sub(r'<p><img [^>]*></p>', fig, body)
body = body.replace('<table>', '<div class="scroll"><table>').replace('</table>', '</table></div>')
head, rest = body.split('<h2', 1)
links = ''.join(f'<a href="#{i}">{t}</a>' for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body))
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Musical Buds system design</title>
<meta name="claude:search" content="System design for The Musical Buds, a React Native app for a music school with parent, teacher and admin logins. Flowcharts for onboarding, rescheduling, class logs, fees and month end, plus architecture, database tables, costs and open decisions.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#12141c);--ink:light-dark(#171a26,#e9ebf3);--soft:light-dark(#555b70,#a9afc3);--line:light-dark(#dcdfe8,#2e3344);--blue:light-dark(#2747c7,#9db1ff);--tint:light-dark(#eef1fd,#1c2238)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}html{{scroll-padding-top:72px}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Figtree,system-ui,sans-serif;overflow-x:clip}}
header{{background:#2747c7;color:#fff;padding:56px 0 40px}}header a{{color:#fff}}
header>*,main>*{{max-width:1120px;margin-inline:auto;padding-inline:20px}}
h1{{font-size:clamp(32px,6vw,52px);line-height:1.05;font-weight:800;margin-block:0 20px;text-wrap:balance}}
h2{{font-size:32px;line-height:1.1;font-weight:800;margin-block:72px 16px}}h3{{font-size:21px;margin-block:36px 8px}}
p,li{{max-width:70ch}}main>p,header>p{{max-width:1120px}}main>ul,main>ol{{padding-inline-start:44px}}li{{margin-block:6px}}
main a{{color:var(--blue)}}nav{{background:var(--bg);border-bottom:1px solid var(--line)}}
nav div{{display:flex;gap:4px;scrollbar-width:thin;max-width:1120px;margin:auto;padding:6px 12px}}nav a{{flex:none;color:var(--ink);text-decoration:none;font-size:15px;padding:10px;white-space:nowrap}}nav a:hover{{color:var(--blue)}}
.scroll{{overflow-x:auto}}figure{{margin-block:24px;text-align:center}}figure img{{max-width:100%;height:auto;border-radius:10px;display:inline-block}}
table{{border-collapse:collapse;width:100%;font-size:16px;line-height:1.45}}th,td{{text-align:start;vertical-align:top;padding:10px 14px 10px 0;border-bottom:1px solid var(--line)}}th{{color:var(--soft);font-weight:600}}td:first-child{{font-weight:600}}
blockquote{{margin:12px auto;padding:0 20px}}blockquote p{{background:var(--tint);border-radius:12px;padding:16px 20px;margin:0}}
code{{font-size:.9em;background:var(--tint);padding:2px 5px;border-radius:4px;overflow-wrap:anywhere}}main{{padding-bottom:80px}}
@media(min-width:900px){{nav{{position:sticky;top:0;z-index:1}}}}
@media(max-width:600px){{table{{font-size:14px;min-width:520px}}h2{{font-size:27px;margin-top:56px}}}}
</style></head><body><header>{head}</header><nav aria-label="Sections"><div class="scroll">{links}</div></nav><main><h2{rest}</main></body></html>'''
(out / 'index.html').write_text(page, encoding='utf8')
print('ok', len(page), page.count('<figure'))
