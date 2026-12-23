<div align="center">

# Client Magnet System, webinar page

One page, one job: help architects and interior designers decide to book a seat.

**[utsav-webinar.pages.dev](https://utsav-webinar.pages.dev)**

<a href="https://utsav-webinar.pages.dev"><img src=".github/readme/hero.webp" width="100%" alt="The first screen: Utsav on a teal sofa turns her head to follow the cursor, beside the headline and the booking button"></a>

</div>

A redesign of the landing page for Utsav Kamboj's live webinar. The first screen says who it is for, what they get, when it is and how to book. Everything below it earns that click.

This is a preview. The new date, the payment link and the video testimonials are still to come, so the booking buttons do nothing yet.

It is hand-written HTML, CSS and JavaScript. No framework and no animation library.

## Ninety squares

<img src=".github/readme/squares.webp" width="100%" alt="Ninety squares fall into a calendar, a magnet, a pipeline, a rupee sign, a key and a machine">

The page asks visitors to imagine a full calendar, clients coming to them, higher prices and no agency. The same ninety squares act out each one: a calendar, a magnet, a pipeline, a rupee sign, a key and finally a machine that keeps turning. Each picture is only a list of ninety positions, and scrolling moves every square from one list to the next.

## Real messages, not quotes

<img src=".github/readme/results.webp" width="100%" alt="Three columns of messages from participants slide past each other while the result on the left changes">

Thirty-two messages and reviews from participants slide past in three columns while the result beside them changes. Any of them opens full size.

## The rest of the page

<table>
<tr><td width="50%"><img src=".github/readme/learn.webp" alt="What the webinar covers, as a grid of coloured tiles and photos"></td><td width="50%"><img src=".github/readme/ready.webp" alt="The last section: the question, Utsav, the price and the booking details"></td></tr>
<tr><td>What you learn, in a grid that is quick to scan.</td><td>The price, date and button together, with nothing competing.</td></tr>
</table>

## On a phone

<img src=".github/readme/phones.webp" width="100%" alt="Four phone screens: the first screen, the squares, the results and the booking section">

## Design decisions

| Decision | Why |
|---|---|
| The audience opens the headline | The right visitor knows within a second that this is for them. |
| Date, time and button form one block | They are the three things someone needs to book. |
| Every colour comes from the first photo | Sofa teal, cardigan yellow, wall ivory and sand. The page and the picture belong together. |
| One typeface, Figtree | Size and space carry the hierarchy. |

## How it stays smooth

- **Head turn:** 133 frames, placed by how far the face really travels, with the two nearest mixed on every refresh. Only the moving part of the photo is swapped.
- **Loading:** the page itself comes first. The head turn loads after it, in the size the screen needs.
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
| `scenes.css` | The squares, the results and the closing section |
| `phone.css` | Phones, tablets and phones held sideways |
| `main.js` | Header, squares, messages and the pop-up |
| `turn.js` | The head that follows the cursor |

Hosted on Cloudflare Pages.

## Credits

Designed by [Arpit Yadav](https://arpit-ai.pages.dev) and made in Claude. Photos, messages, words and the Utsav Kamboj name belong to [Utsav Kamboj](https://www.instagram.com/utsav_kamboj/) and the people who wrote them, and logos to their owners. Please do not reuse them.
