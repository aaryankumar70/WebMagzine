# WebMagazine — Adding & Reusing UI Designs

WebMagazine is structured as an extensible UI & motion craft vault centered around a 3D Cylinder Carousel (`src/components/CylinderCarousel.tsx`).

## Running Locally

```bash
npm install
npm run dev
```

## How to Add a New UI Design Later

1. **Create a self-contained folder** under `src/designs/<your-slug>/index.tsx` exporting your default React component:
   ```tsx
   export default function MyNewEffect() {
     return <div className="h-full w-full">...</div>;
   }
   ```
   Keep any Three.js renderers, shaders, or scroll listeners cleaned up inside `useEffect` return handlers so mounting/unmounting stays leak-free.

2. **Register it in `src/registry/designs.ts`** by appending a new entry to `DESIGNS`:
   ```ts
   {
     id: 'my-new-effect',
     issueNumber: '11',
     title: 'My New Effect',
     subtitle: 'Short one-line summary of the interaction',
     category: 'Shaders & WebGL',
     issue: 'Vol. 02 — New Discoveries',
     inspiration: 'Studio Name',
     accentColor: '#38bdf8',
     cardBg: '#0b0c10',
     cardInk: '#ffffff',
     surfaceBg: 'dark',
     previewMotif: 'editorial-default',
     tags: ['Three.js', 'Custom'],
     dependencies: ['three'],
     interactionHint: 'Move cursor or scroll to interact',
     loadComponent: () => import('../designs/my-new-effect'),
     loadSources: async () => [
       {
         filename: 'MyNewEffect.tsx',
         language: 'tsx',
         code: (await import('../designs/my-new-effect/index.tsx?raw')).default,
       },
     ],
   }
   ```

That's it—the new design automatically appears on the 3D Cylinder Carousel (which automatically stacks into multi-ring bands once you pass 12 items), in the Archive Index search drawer, in its own `#/design/<your-slug>` sandbox route, and in the `</> Code` drawer for one-click reuse in future projects.
