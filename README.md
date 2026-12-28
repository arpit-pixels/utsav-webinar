<div align="center">

# Client Magnet System, webinar page

One page, one job: help architects and interior designers decide to book a seat.

**[utsav-webinar.pages.dev](https://utsav-webinar.pages.dev)**

<a href="https://utsav-webinar.pages.dev"><img src=".github/readme/hero.webp" width="100%" alt="The first screen: Utsav on a teal sofa, with the headline in three big lines below her and the date on two calendar leaves"></a>

</div>

A redesign of the landing page for Utsav Kamboj's live webinar. The first screen says who it is for, what they get, when it is and how to book. Everything below it earns that click.

This is a preview. The new date, the payment link and the video testimonials are still to come, so the booking buttons do nothing yet.

It is hand-written HTML, CSS and JavaScript. No framework and no animation library.

## 216 blocks, six pictures

<img src=".github/readme/squares.webp" width="100%" alt="Loose blocks gather into a calendar, a magnet, three buildings, a rupee sign, a key and a machine of turning rings">

The page asks visitors to imagine a full calendar, clients coming to them, higher prices and no agency. The same 216 blocks act out each line in 3D: a calendar that fills up, a magnet, three buildings, a rupee sign, a key and finally a machine that keeps turning.

Scrolling only chooses the picture. Each one then builds itself to the end, so stopping anywhere never leaves a half-made shape. It is drawn on a plain 2D canvas with its own small camera and light, no WebGL, and it lowers its own detail on slow computers.

## Real messages, not quotes

<img src=".github/readme/results.webp" width="100%" alt="Three columns of messages from participants slide past each other while the result on the left changes">

Thirty-two messages and reviews from participants slide past in three columns while the result beside them changes. Any of them opens full size.

## The rest of the page

<table>
<tr><td width="50%"><img src=".github/readme/learn.webp" alt="What the webinar covers, as a grid of coloured tiles and photos"></td><td width="50%"><img src=".github/readme/ready.webp" alt="The last section: the question, Utsav, the price and the booking details"></td></tr>
<tr><td>What you learn, in a grid that is quick to scan.</td><td>The price, date and button together, with nothing competing.</td></tr>
</table>

## On a phone

<img src=".github/readme/phones.webp" width="100%" alt="Four phone screens: the first screen, the blocks, the results and the booking section">

## Design decisions

| Decision | Why |
|---|---|
| The audience opens the headline | The right visitor knows within a second that this is for them. |
| Date, time and button form one block | They are the three things someone needs to book. |
| Every colour comes from the first photo | Sofa teal, cardigan yellow, wall ivory and sand. The page and the picture belong together. |
| One typeface, Figtree | Size and space carry the hierarchy. |

## How it stays smooth

- **Loading:** the first screen is one still photo, in the size the screen needs. Pictures further down load as you reach them.
- **No live blur, filters, masks or blend modes**, because they are slow on some laptops.
- **Less motion:** the page respects `prefers-reduced-motion`.

## Run it

```bash
git clone https://github.com/arpit-pixels/utsav-webinar.git
cd utsav-webinar
python -m http.server 8000
```

Then open `http://localhost:8000`.

| File | What is in it |
|---|---|
| `index.html` | All the words and sections |
| `styles.css` | Type, colour, grid and the calm sections |
| `scenes.css` | The blocks section, the results and the closing section |
| `phone.css` | Phones, tablets and phones held sideways |
| `blocks.js` | The 3D blocks: pictures, camera, light and timing |
| `main.js` | Header, messages and the pop-up |

Hosted on Cloudflare Pages.

## Credits

Designed and built by [Arpit Yadav](https://arpit-ai.pages.dev). Photos, messages, words and the Utsav Kamboj name belong to [Utsav Kamboj](https://www.instagram.com/utsav_kamboj/) and the people who wrote them, and logos to their owners. Please do not reuse them.
