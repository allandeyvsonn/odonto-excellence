# Odonto Excellence — Landing Page

A premium dental clinic landing page built with modern web technologies. Showcasing services, patient testimonials, and seamless user experience for "Odonto Excellence" in São Paulo, Brazil.

## Tech Stack

- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite 6
- **3D:** Three.js, one real-time scene driven by scroll (lazy-loaded)
- **Styling:** CSS Modules
- **Typeface:** Mona Sans (self-hosted via Fontsource)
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

The optimized build is generated in the `dist/` directory.

## Project Structure

```
src/
├── cena/                # 3D scene
│   ├── cena.ts          # Scroll choreography, camera framing, render loop
│   ├── materiais.ts     # Enamel, titanium, clear aligner and studio lighting
│   └── modelos.ts       # GLB loading
├── components/
│   ├── Palco/           # Mounts the single canvas and moves it between sections
│   ├── Jornada/         # Hero + the four treatments
│   ├── BeforeAfter/     # Before/after comparison
│   ├── About/ Testimonials/ FAQ/ FinalCTA/ Footer/ Navbar/ FloatingWhatsApp/
├── conteudo.ts          # Contact links and chapter colors
└── index.css            # Design tokens and base styles
scripts/modelos/         # Python that generates the 3D geometry
public/modelos/          # Generated GLB + fallback images
```

## The 3D scene

One canvas stays fixed while colored blocks scroll behind it, and each block changes what
happens to the tooth: the root gives way to an implant, a porcelain veneer seats on an incisor,
a band of light whitens it, and it joins an arch that straightens before the aligner fits.

- To change timing, edit the `suave(progress, start, end)` calls in `src/cena/cena.ts`.
- To change the shapes, edit `scripts/modelos/gerar_dentes.py` and run `scripts/modelos/gerar.sh`.
- With `prefers-reduced-motion`, each block shows its final state with no scroll animation.
- Without WebGL, the images in `public/modelos/*.webp` are shown instead.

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

## License

Apache License 2.0
