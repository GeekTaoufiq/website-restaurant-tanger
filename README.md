# Website Restaurant Tanger — Dar Tanja (demo)

Demo website for a Moroccan restaurant in Tangier. It has 4 pages: Home, Menu, About and Contact.

- Animations on scroll (reveal, parallax, counters)
- Responsive (mobile, tablet, desktop)
- 3 languages: English, Français, العربية (RTL)
- Menu with prices in Moroccan dirhams (DH)

## Run locally

```powershell
python -m http.server 5500 --directory .
```

Then open http://localhost:5500

## Customize for a new client

| File | What to change |
|------|----------------|
| `js/i18n.js` | All texts in 3 languages (name, address, hours…) |
| `js/menu-data.js` | Dishes, descriptions, prices, photos |
| `css/style.css` | Colours at the top (`--navy`, `--gold`, `--terra`) |

The photos come from Unsplash and are placeholders. The booking form is a demo and does not send anything.
