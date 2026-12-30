# Сайт Yan Balitski и админка

- `content/` — все тексты: `site.json` и по файлу на каждый кейс.
- `img/` — картинки и видео, загрузки из админки попадают в `img/uploads/`.
- `build.py` собирает сайт в `dist/`. Оформление лежит в `src/`, иконки в `assets/`.
- Админка: `адрес-сайта/admin` (Decap CMS). Каждое сохранение делает коммит, и Cloudflare пересобирает сайт.

## Один раз настроить

1. **Cloudflare:** Workers & Pages → Create → Pages → Connect to Git → `portfolio-site`.
   Build command `python3 build.py`, output directory `dist`.
   Переменная `SITE_URL` = адрес нового сайта, например `https://имя-проекта.pages.dev`.
2. **GitHub:** Settings → Developer settings → OAuth Apps → New OAuth App.
   Homepage URL = `SITE_URL`, Authorization callback URL = `SITE_URL/api/callback`.
3. **Cloudflare:** в проекте Settings → Variables and secrets добавить `GITHUB_CLIENT_ID` и
   `GITHUB_CLIENT_SECRET` из этого приложения, затем Retry deployment.
4. Открыть `SITE_URL/admin` и войти через GitHub.

## Проверить на компьютере

```sh
python3 build.py
npx decap-server                                  # в одном окне
python3 -m http.server 8000 --directory dist      # в другом
```

Админка: `http://localhost:8000/admin`. После правок снова запустить `python3 build.py`.

## Файлы

Картинки: webp или jpg, около 1600 px по ширине. Видео: mp4 (H.264) без звука, не больше 25 МБ на файл.
