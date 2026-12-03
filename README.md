# Google Calendar Colour Blocks

A tiny browser add-on that makes Google Calendar's **Month view** show every event as a solid colour block, in each event's own colour.

Google only does this for all-day events. Events with a start time get a small coloured dot and black text, which makes a busy month hard to read at a glance. This add-on paints them like all-day events instead.

| Before | After |
| --- | --- |
| ![Month view before: timed events are a dot and black text](screenshots/before.png) | ![Month view after: timed events are solid colour blocks](screenshots/after.png) |

- Works with every calendar and every event colour, including custom colours.
- Text turns white on dark colours and dark on light ones, so it stays readable.
- Keeps up when you change month, add or edit events.
- Week, Day and Schedule views are left exactly as they are.

## Install in Chrome

1. [Download this project as a ZIP](https://github.com/robinlysne13/gcal-colour-blocks/archive/refs/heads/main.zip) and unzip it.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the unzipped folder.
5. Open or reload [Google Calendar](https://calendar.google.com) and switch to Month view.

Keep the unzipped folder where it is: Chrome runs the add-on from it.

This also works in other Chrome-based browsers (Edge, Brave, Arc, Opera) through their own extensions page.

## Or install as a userscript

If you use [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/), open [`colour-blocks.user.js`](https://raw.githubusercontent.com/robinlysne13/gcal-colour-blocks/main/colour-blocks.user.js) and click **Install**. This works in Firefox and Safari too.

## Privacy

It collects no data. It only runs on `calendar.google.com`, asks for no extra permissions, makes no network requests and stores nothing. It reads each event's colour from the page and repaints the event. That's all.

## If it stops working

Google sometimes changes how Calendar is built, which can break add-ons like this one. If that happens, please [open an issue](https://github.com/robinlysne13/gcal-colour-blocks/issues).

## License

[MIT](LICENSE)
