# Odonto Excellence — Landing Page

A premium dental clinic landing page built with modern web technologies. Showcasing services, patient testimonials, and seamless user experience for "Odonto Excellence" in São Paulo, Brazil.

## Tech Stack

- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite 6
- **3D:** Three.js, one real-time scene driven by scroll (lazy-loaded)
- **Styling:** CSS Modules
- **Typefaces:** Inter and Playfair Display Italic (self-hosted via Fontsource)
- **Icons:** Lucide React
- **Language:** Portuguese (Brazilian)

## Getting Started

### Prerequisites
- Node.js 18+

### Installation

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

   The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The optimized build is generated in the `dist/` directory. Its last step (`scripts/prerender.mjs`)
writes the full page into `index.html`, so text shows before JavaScript and crawlers read all of it.

## Project Structure

```
src/
├── cena/                # 3D scene
│   ├── cena.ts          # Scroll choreography, camera framing, render loop
│   ├── ambiente.ts      # Clinic photos, light, haze and dust behind the 3D objects
│   ├── capsula.ts       # Fluted glass capsule from the opening
│   ├── materiais.ts     # Enamel, titanium, gum, glass and studio lighting
│   └── modelos.ts       # GLB loading
├── components/
│   ├── Palco/           # Mounts the single canvas and moves it between sections
│   ├── Jornada/         # Hero + the four treatments
│   ├── BeforeAfter/     # Before/after comparison
│   ├── About/ Testimonials/ FAQ/ FinalCTA/ Footer/ Navbar/ FloatingWhatsApp/
├── conteudo.ts          # Contact links and FAQ (also feeds the FAQ structured data)
├── entrada-servidor.tsx # Renders the page to HTML at build time
└── index.css            # Design tokens and base styles
scripts/modelos/         # Generates the 3D geometry and the still frames
public/ambiente/         # Clinic photos used behind the 3D scene
public/modelos/          # Generated GLB
public/quadros/          # Still frames of each chapter (desktop and phone)
```

## The 3D scene

One canvas stays fixed behind the text. It draws a clinic photo per chapter (with focus, zoom,
light and dust of its own) and the tooth in front of it: a glass capsule opens, the root gives way
to an implant, a porcelain veneer seats on an incisor, a band of light whitens it, and it joins an
arch that straightens before the aligner fits. A curved edge of glass wipes one photo into the next.

- To change timing, edit the `suave(progress, start, end)` calls in `src/cena/cena.ts`.
- To change the shapes, edit `scripts/modelos/gerar_dentes.py` and run `scripts/modelos/gerar.sh`.
- With `prefers-reduced-motion`, each chapter shows its final state with no scroll animation.
- The scene only loads after the page, and only with GPU acceleration. Without it (or with data
  saver on), the still frames in `public/quadros/` are shown. Add `?3d=1` to force the 3D.
- After changing the scene, regenerate those frames with `scripts/modelos/quadros.cjs`.
- Photo framing and light color per chapter live in `JANELAS` and `LUZES`, in `src/cena/ambiente.ts`.

## Available Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run preview` — Preview production build locally
- `npm run lint` — Run TypeScript type checking
- `npm run format` — Format code with Prettier
- `npm run type:check` — Check TypeScript types

## Deployment

The site is deployable to any static hosting (Netlify, Vercel, GitHub Pages, etc.). Simply build and deploy the `dist/` folder:

```bash
npm run build
# Deploy dist/ folder to your hosting provider
```

## Credits

Clinic and smile photos in `public/ambiente/` are from [Unsplash](https://unsplash.com/license),
color graded for this page.

## License

Apache License 2.0
