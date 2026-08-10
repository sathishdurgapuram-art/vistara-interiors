# Vistara — From Land to Dream Home

Premium cinematic web experience for a real-estate / construction / interior-design journey.

## Scenes (Phase 1)

1. **Dream** — wireframe house emerges from darkness  
2. **Land** — aerial plot selection  
3. **Blueprint** — architectural plan constructs itself, then rises into 3D  
4. **Construction** — progressive build of the same house  
5. **Interior intro** — camera enters an unfinished living room  

Scenes 6–9 are intentionally not built yet.

## Stack

- Next.js (App Router) + React + TypeScript  
- Tailwind CSS  
- GSAP + ScrollTrigger  
- Lenis smooth scroll  
- Three.js / React Three Fiber  
- Lucide icons  

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and scroll to travel the story.

## Tunables

Edit `src/lib/story/config.ts` to adjust:

- scene duration windows  
- camera keyframes  
- copy / text timing  
- total scroll length  

Brand colors live as CSS variables in `src/app/globals.css`.
