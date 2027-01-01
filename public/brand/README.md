# Auto CRM logo

The assistant robot: a rounded head with a screen face and two happy eyes, on two rounded feet. SVG sources are in `svg/`, PNG exports in `png/`
(the number is the width in pixels).

| Files                                     | Use                                                         |
| ----------------------------------------- | ----------------------------------------------------------- |
| `mark-green`                              | The mark on light backgrounds (the default)                 |
| `mark-mint`                               | The mark on dark backgrounds                                |
| `mark-black`, `mark-white`                | One-colour print, photos, coloured backgrounds              |
| `app-icon-*`                              | Rounded tiles: deep green, dark and light                   |
| `app-icon-*-square`                       | The same, full bleed, where the platform rounds the corners |
| `lockup-horizontal-*`, `lockup-stacked-*` | Mark with the name; `light` or `dark` names the background  |

Colours: green `#44745e`, mint `#8fc1a9`, deep green `#235347`, near black `#09090b`.
The wordmark is Bricolage Grotesque SemiBold, converted to outlines, so no font is needed.

Keep clear space around the mark of at least a quarter of its width, and don't stretch or recolour it.

The app itself uses `public/logo.svg`, `src/app/icon.svg`, `src/app/favicon.ico` and the `BrandMark`
component. Change those together with these files.
