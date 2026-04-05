# Odonto Excellence — Landing Page

A premium dental clinic landing page built with modern web technologies. Showcasing services, patient testimonials, and seamless user experience for "Odonto Excellence" in São Paulo, Brazil.

## Tech Stack

- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS v4 + CSS Modules
- **Animation:** Framer Motion (motion/react)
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
├── components/
│   ├── Navbar/          # Navigation header with scroll detection
│   ├── Hero/            # Full-viewport hero section with parallax
│   ├── Services/        # Dental treatments offered
│   ├── BeforeAfter/     # Before/after photo gallery
│   ├── About/           # Clinic information
│   ├── Testimonials/    # Patient reviews
│   ├── FAQ/             # Q&A accordion with schema markup
│   ├── FinalCTA/        # Conversion call-to-action
│   ├── Footer/          # Footer links and info
│   └── FloatingWhatsApp/ # Floating WhatsApp button
├── App.tsx              # Main app component with loading screen
├── index.css            # Global styles and CSS variables
└── main.tsx             # Entry point
```

## Features

- **Responsive Design:** Mobile-first, fully responsive layout
- **Dark Editorial Aesthetic:** Premium, minimalist design with luxury appeal
- **SEO Optimized:** Structured data (JSON-LD), Open Graph, canonical URLs
- **Fast Loading:** Optimized with Vite and code splitting
- **Interactive Components:** Smooth animations and scroll-triggered effects
- **Multi-language:** Portuguese (pt-BR) with proper locale tags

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
