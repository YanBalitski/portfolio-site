# Сайт Yan Balitski и админка

- `content/` — все тексты: `site.json` и по файлу на каждый кейс.
- `img/` — картинки и видео, загрузки из админки попадают в `img/uploads/`.
- `build.py` собирает сайт в `dist/`. Оформление лежит в `src/`, иконки в `assets/`.
- Админка: `адрес-сайта/admin` (Decap CMS). Каждое сохранение делает коммит, и оба сайта пересобираются.

## Где что опубликовано

- **Открытый сайт** — GitHub Pages (`.github/workflows/pages.yml`), без админки, адрес https://yanbalitski.space.
- **Админка** — Cloudflare Pages из этого же репозитория, закрыта Cloudflare Access (код на почту).

## Один раз настроить админку

1. Cloudflare Pages: проект из `portfolio-site`, команда `python3 build.py`, папка `dist`.
2. Cloudflare Access: приложение на домен проекта (и `*.` поддомены), доступ только по вашей почте.
3. GitHub → Settings → Developer settings → OAuth Apps → New:
   Homepage URL = адрес проекта, callback URL = адрес проекта + `/api/callback`.
4. В Cloudflare добавить переменные `SITE_URL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, затем Retry deployment.

## Проверить на компьютере

```sh
python3 build.py
npx decap-server                                  # в одном окне
python3 -m http.server 8000 --directory dist      # в другом
```

Админка: `http://localhost:8000/admin`. После правок снова запустить `python3 build.py`.

## Файлы

Картинки и видео публикуются в том виде, в каком загружены: сборка их не сжимает и не конвертирует.
Чтобы видео играло во всех браузерах, загружайте MP4 (H.264) или WebM. Один файл в GitHub не может быть больше 100 МБ.
