# Day pages: what is shared, what is yours

Order of loading on a day page: `soft.css` (kit) > `style.css` (shared day parts) > `days/day-NN.css` (that day only) > `shell.css` (reading line, share links; added by `days.js`).
Days 1 to 3 are finished: open them as the model. Days 4 to 9 still have their old block in `days/day-NN.css`; the rules that touched the shared parts are already gone from it.

## To finish a day
1. Rewrite `days/day-NN.css` with the kit's `--s-*` variables. When nothing uses the old names any more, delete the `body.theme-...` block at its top.
2. In the page head remove the two `preconnect` lines and the Google Fonts line (DM Sans comes from `fonts.css`).
3. Give the opening the class `hero` in place of (or next to) `acct-hero`, `l-hero` ... : words flat on top, picture in the wide window below.
4. Add `wide` to a chapter whose content needs the whole page width (more than about 830px).

## Shared classes (style.css)
| Class | What it is |
|---|---|
| `.wrap`, `.col` | page width (1240px, same as the top bar); a readable text width |
| `.hero` + `.meta .label`, `.display`, `.lede`, `.scroll-cue` | opening. The artwork stays the background of `.hero` itself (`style="background-image:..."`, `background-position` moves it) and is shown by `::after` in a window |
| `.dossier` | main card at a glance: `dl > div > dt.label + dd`, 3 columns, 2 on a tablet, 1 on a phone |
| `.chapter` | heading in the left column (stays in view), everything else in the right one |
| `.chapter.wide` | heading on top, content over the whole width |
| `.chapter.col` | a chapter of words only; larger text |
| `.chapter-head` > `.num`, `.display`, `.kind` | number disc, heading, the "Checked facts / My view" label (`.kind` is added by `shell.js`) |
| `.ways li` > `.k` (+ `small`), `.v` | flat rows with grooves: name, text |
| `.stats` > `.stat` > `b`, `span` | three big numbers in pressed fields |
| `.ledger li` > `.when`, text, optional third item (`.price`, `.lv`) | timeline with a pressed groove and knobs; `li.big` or `li.up` = orange dot; `.tag`, `.lv` = small facts with a dot. Change `--when` for wider dates |
| `.band` > `.wrap` > `.quote` | picture window with a line below; the picture is the background of `.band` |
| `.band.band-right` | the line on the left, a 3:2 picture on the right |
| `.quote` (+ `em`) | large flat line; `em` in the accent colour |
| `.concept` > `.label`, `h3`, the rest | second main card: name on the left, lesson on the right |
| `.bcg-note` | small remark under a chart or card |
| `.fact` (row: `.facts`) | small fact nobody can press: words with a 7px dot, flat; `--dot` sets the dot's colour |
| `.sub-h` | smaller heading inside a chapter |
| `h3.small` | name of a card right under a chapter heading (looks like an `h4`) |
| `.sources`, `.share`, `.share-btns` | sources line; share links (the last two are built by `shell.js`) |
| `.up-next` > `.wrap` > `.label`, `.display`, `p` | card to the next product with picture window and arrow disc |
| `.rise` / `.rise.in` | rises into place when reached; `.in` is added by the day's script |

## Page variables
`--page` width, `--head-col` and `--col-gap` the two chapter columns, `--part` space above a part, `--card-x` / `--card-y` padding of a main card. They shrink by themselves on small screens.

## Kit classes used so far
`s-window` (picture frame), `s-seg` with `data-seg` (sliding tabs, needs `soft.js`; see the frame demo on day 3).
Pictures and canvases that are artwork stay dark in the light theme, inside their window.
