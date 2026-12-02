# Sultan Movies

موقع أفلام بسيط (عربي، RTL) بدون أي مكتبات أو أدوات بناء. ملفات ثابتة فقط، ويشتغل على GitHub Pages.

A static movie site. Plain HTML, CSS and JavaScript. No build step.

## Structure

```
index.html          page markup
css/style.css       all styles
js/catalog.js       film list (title, year, poster, video link, details)
js/app.js           the app: routing, search, details sheet, watch page, My List
assets/posters/     one poster per film, named after the film id
assets/             logos and other images
```

## Add or change a film

Edit `js/catalog.js`. Each film is one object:

- `id`: short unique name, also the poster file name (`assets/posters/<id>.jpg`)
- `video`: a direct `https://archive.org/download/...mp4` link. A film without one shows "قريبًا" and does not play.

## Pages

The address changes as you move (hash routes):

- `#/` home
- `#/movies/<section>` a section
- `#/watch/<id>` the watch page for a film
- `#/list` My List

## Notes

- Poster and film data come from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.
- Only upload videos you hold the rights to.
