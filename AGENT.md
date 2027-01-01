# Notes for agents

Read [README.md](README.md) first: it covers the structure, writing, previewing and publishing.

- Keep it to Hugo and one stylesheet. JavaScript belongs only to `assets/stage.js` and to live figures (plain modules beside the post), no libraries. A page must still be readable without it. Ask before adding a dependency.
- Post addresses are `/<file name>.html` and the archive is `/blog-index.html`. Do not rename a published post's file: that breaks its links.
- Colour marks data only (notes, code). Everything else is grey.
- Check a change with `hugo --panicOnWarning`, then look at it at phone and desktop widths, in light and dark.
- Commits: one clear subject line, no body, no trailers.
