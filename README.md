# The Compiler's Garage

Lex Zabrovsky's blog: <https://lex-zabrovsky.github.io/compilers-garage/>

Built with [Hugo](https://gohugo.io/installation/), one program with nothing else to install. JavaScript is loaded only by posts that have live figures or stages.

## Write

Add `content/posts/YYYY-MM-DD-slug.md`:

```markdown
---
title: "Post title"
subtitle: "Optional second line"
date: 2027-01-01
---

Text starts here. The title is added for you.
```

The home page, the archive, the contents list and the RSS feed update themselves.

- **Photos:** make a folder `content/posts/YYYY-MM-DD-slug/` with the post as `index.md` and the images beside it, then write `![Caption](photo.jpg)`. Smaller sizes are made during the build.
- **Math:** `\( inline \)` or a `$$` block, in LaTeX. Hugo renders it during the build with KaTeX 0.18.4; `static/katex/` holds the matching stylesheet and fonts, so update both together.
- **Live figures:** put a module beside the post, name it in the post's settings (`script: anderson.js`) and place the figure with the `live` shortcode in the first part of a stage. See the Anderson localization post.
- **Stages:** on wide screens the equation, code, table or figure of the part being read stays in view on the right. On phones equations are in the text and stay at the top until the next one. Start each part with `{{% part %}}` and put what it refers to after its text; a part without its own keeps the last one. In a stage with a live figure, `{{% part w="10" %}}` sets its disorder when the reader gets there, and `log="true"` turns on the log scale.

  ```markdown
  {{% stage %}}

  {{% part %}}
  Text about the equation.

  $$
  E = mc^2
  $$

  {{% part %}}
  More text about it.

  {{% /stage %}}
  ```
- **PDF:** put the file beside the post and add `{{< pdf "file.pdf" "Title" >}}`.
- **Notes:** start a quote with `> [!NOTE]`.

## Preview and build

```sh
hugo server   # live preview at http://localhost:1313/compilers-garage/
hugo          # builds the site into public/
```

With Nix and nothing installed: `nix run nixpkgs#hugo -- server`.

## Publish

A push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`). The Hugo version is set there.

## Where things are

| Path | What |
| --- | --- |
| `hugo.toml` | Site name, address and settings |
| `content/` | Posts and the home page text |
| `layouts/` | Page templates; `_markup/` holds images, notes, headings and tables |
| `assets/main.css` | The whole style; colours are at the top |
| `assets/stage.js` | Follows the reader through a stage |

[MIT](LICENSE.md)
