#!/usr/bin/env python3
"""Builds the site into dist/ from content/ (edited through /admin). No dependencies."""
import glob, html, json, os, re, shutil, subprocess
from urllib.parse import quote

SITE = json.load(open('content/site.json', encoding='utf-8'))
PROJECTS = []
for path in glob.glob('content/projects/*.json'):
    p = json.load(open(path, encoding='utf-8'))
    p['slug'] = re.sub(r'[^a-z0-9а-яё-]+', '-', os.path.basename(path)[:-5].lower()).strip('-')
    PROJECTS.append(p)
PROJECTS.sort(key=lambda p: (p.get('order') or 999, p.get('title', '')))


# ---- videos: re-encoded to a light mp4 with a poster frame; skipped when ffmpeg is not installed ----
def optimize_videos():
    if not shutil.which('ffmpeg') or not shutil.which('ffprobe'):
        print('video optimizer: ffmpeg not found, skipped')
        return
    for f in sorted(glob.glob('img/uploads/*')):
        base, ext = os.path.splitext(f)
        if ext.lower() not in ('.mp4', '.webm', '.mov', '.m4v', '.mkv'):
            continue
        out = base + '.mp4'
        if ext.lower() != '.mp4' or os.path.getsize(f) > 24_000_000:
            tmp = base + '.opt.mp4'
            r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-an', '-vf', "scale='min(1200,iw)':-2,fps=30",
                                '-c:v', 'libx264', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp],
                               stdin=subprocess.DEVNULL)
            if r.returncode == 0:
                os.replace(tmp, out)
        poster = base + '.poster.webp'
        if os.path.exists(out) and not os.path.exists(poster):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '0.1', '-i', out, '-frames:v', '1', poster],
                           stdin=subprocess.DEVNULL)


# ---- helpers ----
def esc(t):
    return html.escape(str(t or ''), quote=True)


def lines(items):
    return '<br>'.join(esc(i) for i in items or [] if i)


def url(path):
    """A path from the admin ("/img/uploads/x.webp") as a relative address."""
    return esc(quote(path.lstrip('/'))) if path else ''


def img(path, alt='', lazy=True, cls=''):
    if not path:
        return ''
    c = f' class="{cls}"' if cls else ''
    l = ' loading="lazy"' if lazy else ''
    return f'<img{c} src="{url(path)}" alt="{esc(alt)}"{l}>'


def media(block):
    video = block.get('video')
    if video and not os.path.exists(video.lstrip('/')):
        video = os.path.splitext(video)[0] + '.mp4'
    if video and os.path.exists(video.lstrip('/')):
        poster = block.get('image') or os.path.splitext(video)[0] + '.poster.webp'
        attr = f' poster="{url(poster)}"' if os.path.exists(poster.lstrip('/')) else ''
        return f'<video src="{url(video)}"{attr} muted loop playsinline preload="metadata"></video>'
    return img(block.get('image'))


def external(label, address):
    if not address:
        return ''
    if '@' in address and ':' not in address:
        return f'<a href="mailto:{esc(address)}">{label}</a>'
    return f'<a href="{esc(address)}" target="_blank" rel="noopener noreferrer">{label}</a>'


def icon(name, size=18):
    return f'<img src="assets/{name}.svg" width="{size}" height="{size}" alt="">'


# ---- shared parts ----
def header(current):
    cv = SITE['links'].get('cv')
    nav = []
    for key, href, label, ic in (('home', 'index.html', 'Home', 'pentagon'), ('about', 'about.html', 'About', 'alien')):
        cur = ' aria-current="page"' if key == current else ''
        nav.append(f'<a href="{href}"{cur}>{icon(ic)}{label}</a>')
    if cv:
        nav.append(external(icon('file-description') + 'CV', cv))
    status = f'<span class="status">{esc(SITE["status"])}</span>' if SITE.get('status') else ''
    links = SITE['links']
    contacts = status + ''.join(external(label, links.get(key)) for key, label in
                                (('linkedin', 'Linkedin'), ('email', 'Email'), ('telegram', 'Telegram')))
    return f'''  <header class="header">
    <a class="brand" href="index.html">{icon("logo-star", 28)}<span>{esc(SITE["name"])}</span></a>
    <nav class="nav" aria-label="Main">{"".join(nav)}</nav>
    <div class="contacts">{contacts}</div>
  </header>
'''


STAR = re.search(r'<path d="([^"]+)"', open('assets/star.svg').read()).group(1)


def loader():
    phrases = [p for p in SITE.get('loader_phrases') or [] if p] or ['Loading']
    data = esc(json.dumps(phrases, ensure_ascii=False))
    return f'''  <div class="loader" id="loader" role="status" aria-label="Loading" data-phrases="{data}">
    <div class="loader__row">
      <svg class="loader__star" viewBox="0 0 96 96" aria-hidden="true"><path d="{STAR}" fill="currentColor"/></svg>
      <span class="loader__text">{esc(phrases[0])}</span>
    </div>
    <span class="loader__percent" aria-hidden="true">0%</span>
  </div>
  <noscript><style>.loader{{display:none}}.to-top{{opacity:1;visibility:visible}}</style></noscript>
'''


def page(title, body, current='', cls='', to_top=True):
    top = f'''  <footer class="footer{' footer--about' if current == 'about' else ''}">
    <a class="to-top" href="#top">{icon("chevron-left")}To the top</a>
  </footer>
''' if to_top else ''
    scripts = ''.join(f'  <script src="{s}.js" defer></script>\n' for s in ('squircle', 'loader', 'top', 'video'))
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(SITE.get("description"))}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
{scripts}</head>
<body id="top" class="{cls}">
{loader()}{header(current)}{body}{top}</body>
</html>
'''


def avatar(path, cls=''):
    return f'<div class="avatar {cls}">{img(path, "", False, "avatar__glow")}{img(path, SITE["name"], False, "avatar__photo")}</div>'


def skills():
    items = ''.join(f'<li>{esc(s)}</li>' for s in SITE.get('skills') or [])
    return f'<div class="skills"><h2>{esc(SITE.get("skills_title"))}</h2><ul>{items}</ul></div>'


def experience():
    items = ''.join(
        f'<li style="--o:{-i}"><div class="logo"><div class="logo__shape">{img(j.get("logo"), "", False)}</div></div>'
        f'<div><h2>{esc(j.get("company"))}</h2><p>{esc(j.get("role"))}</p><p class="muted">{esc(j.get("dates"))}</p></div></li>'
        for i, j in enumerate(SITE.get('jobs') or []))
    return f'<ul class="experience">{items}</ul>'


def file_of(p):
    return quote(f'case-{p["slug"]}.html')


def card(p):
    title = esc(p.get('title'))
    if p.get('page'):
        title = f'<a class="card__link" href="{file_of(p)}">{title}</a>'
    tags = ''.join(f'<li>{esc(t)}</li>' for t in p.get('tags') or [])
    return f'''      <article class="card">
        <div class="card__cover">{img(p.get("cover"))}</div>
        <div class="card__info"><h3>{title}</h3><ul class="tags">{tags}</ul></div>
      </article>
'''


# ---- pages ----
def home():
    body = f'''  <main>
    <section class="hero">
      {avatar(SITE.get("avatar"))}
      {skills()}
      <div class="hero__content">
        <h1>{esc(SITE.get("heading"))}</h1>
        {experience()}
      </div>
    </section>
    <section class="projects" aria-label="Projects">
{"".join(card(p) for p in PROJECTS)}    </section>
  </main>
'''
    return page(SITE['title'], body, 'home')


def case(p):
    meta = []
    where = lines([p.get('studio'), p.get('year')])
    for label, value in (('Role', lines(p.get('role'))), ('Where &amp; when', where),
                         ('Scope', lines(p.get('scope'))), ('Industry', lines(p.get('industry'))),
                         ('Link', '<br>'.join(external(esc(l.get('label')), l.get('url')) for l in p.get('links') or []))):
        if value:
            meta.append(f'<div><dt>{label}</dt><dd>{value}</dd></div>')
    content, squares = [], []

    def flush():
        if squares:
            content.append(f'<div class="pair">{"".join(squares)}</div>')
            squares.clear()

    for b in p.get('blocks') or []:
        if b.get('type') == 'square':
            squares.append(f'<div class="shot shot--square">{media(b)}</div>')
            if len(squares) == 2:
                flush()
            continue
        flush()
        if b.get('type') == 'text':
            content += [f'<p class="case__text">{esc(t.strip())}</p>' for t in re.split(r'\n\s*\n', b.get('text') or '') if t.strip()]
        else:
            content.append(f'<div class="shot shot--wide">{media(b)}</div>')
    flush()
    others = [o for o in PROJECTS if o.get('page')]
    at = others.index(p)
    others = (others[at + 1:] + others[:at])[:2]
    more = f'''    <section class="other">
      <h2>Other projects</h2>
      <div class="other__grid">
{"".join(card(o) for o in others)}      </div>
    </section>
''' if others else ''
    body = f'''  <main class="case">
    <div class="case__aside">
      <h1>{esc(p.get("title"))}</h1>
      <a class="back" href="index.html" aria-label="Back to projects">{icon("chevron-back")}</a>
      <dl class="meta">{"".join(meta)}</dl>
    </div>
    <div class="case__content">
      {chr(10).join(content)}
    </div>
{more}  </main>
'''
    return page(f'{p.get("title")} — {SITE["name"]}', body, cls='page-case')


def about():
    data = SITE['about']
    slots = (('p1a', 'p1b', 'p1c'), ('p2a', 'p2b', 'p1c'), ('p3a', 'p3c', 'p1b'))
    blocks = []
    for i, s in enumerate(data.get('sections') or []):
        n = min(i, 2)
        photos = ''.join(f'<span class="photo {slot}">{img(path)}</span>'
                         for slot, path in zip(slots[n], [x for x in s.get('photos') or [] if x]))
        cluster = f'<div class="cluster cluster--{n + 1}" aria-hidden="true"><div class="cluster__ghost">{photos}</div>{photos}</div>' if photos else ''
        blocks.append(f'''      <div class="about__block">
        <section><h2>{icon(s.get("icon") or "ease")}{esc(s.get("title"))}</h2><p>{esc(s.get("text"))}</p></section>
        {cluster}
      </div>
''')
    body = f'''  <main class="about">
    <h1 class="visually-hidden">About {esc(SITE["name"])}</h1>
    {avatar(data.get("portrait"), "avatar--big")}
    <div class="about__content">
{"".join(blocks)}    </div>
    {skills()}
    {experience()}
  </main>
'''
    return page(f'About — {SITE["name"]}', body, 'about', 'page-about')


def not_found():
    nf = SITE['notfound']
    stars = ''.join(f'<img class="star star--{i}" src="assets/star.svg" alt="">' for i in (1, 2, 3))
    body = f'''  <main class="notfound">
    {avatar(nf.get("avatar") or SITE.get("avatar"))}
    <div class="notfound__content">
      <h1>{esc(nf.get("text"))}</h1>
      <a class="button" href="index.html">{esc(nf.get("button"))}{icon("chevron-right")}</a>
    </div>
    {stars}
  </main>
'''
    out = page(f'404 — {SITE["name"]}', body, cls='page-404', to_top=False)
    # the address of a missing page can be any depth, so the paths start at the root
    base = os.environ.get('BASE_PATH', '').rstrip('/') + '/'
    return re.sub(r'((?:src|href)=")(?!https?:|mailto:|#|/)', lambda m: m.group(1) + base, out)


def build():
    optimize_videos()
    shutil.rmtree('dist', ignore_errors=True)
    for folder in ('assets', 'img', 'admin'):
        shutil.copytree(folder, f'dist/{folder}')
    for f in glob.glob('src/*'):
        shutil.copy(f, 'dist/')
    pages = {'index.html': home(), 'about.html': about(), '404.html': not_found()}
    pages.update({f'case-{p["slug"]}.html': case(p) for p in PROJECTS if p.get('page')})
    for name, text in pages.items():
        open(f'dist/{name}', 'w', encoding='utf-8').write(text)
    # the admin signs in through functions/api on the same domain
    origin = (os.environ.get('SITE_URL') or os.environ.get('CF_PAGES_URL') or 'http://localhost:8000').rstrip('/')
    config = open('admin/config.yml', encoding='utf-8').read().replace('__SITE_URL__', origin)
    open('dist/admin/config.yml', 'w', encoding='utf-8').write(config)
    too_big = [f for f in glob.glob('dist/img/**/*', recursive=True) if os.path.isfile(f) and os.path.getsize(f) > 25 * 1024 * 1024]
    if too_big:
        print('WARNING, larger than 25 MB (Cloudflare will refuse):', too_big)
    print(f'built {len(pages)} pages, {len(PROJECTS)} cards')


if __name__ == '__main__':
    build()
