# Sandip Bhandari — Futuristic 3D Cinema Portfolio

A simple, futuristic, interactive **3D Movie Theater** personal portfolio built with **React, TypeScript, Three.js, React Three Fiber, and Tailwind CSS v4**, paired with a **Blender Python scene generator** (`blender/build_cinema_theater.py`).

Zero backend, zero database, zero admin panel — 100% static and ready to publish directly to **`sandipbhandari.com.np`** via **GitHub Pages** for free.

## Highlights

- **Interactive 3D Futuristic Movie Theater**:
  - Curved IMAX screen projecting Sandip's actual portrait and live project movie cards
  - 5-tier futuristic cinema seating with illuminated amber step strips and aisle guides
  - Ribbed acoustic side walls, rear projection booth, volumetric projector light cone, and floating cinema dust motes
  - Clickable 3D project poster lightboxes & wall tags + free drag-to-orbit exploration
  - Smooth camera glides across 6 zones (`01 Hall`, `02 About`, `03 Skills`, `04 Projects`, `05 Credits`, `06 Box Office`) via the bottom Reel Dock or keyboard (`1–6`, `←` / `→`)
- **Project Details Modal**: Category filtering, full engineering overview, highlights, and tech stacks
- **Actual CV Download & Preview**: Direct download of `Sandip-Bhandari-CV.pdf` and inline PDF preview
- **Simple Reader Mode**: One-click switch to a clean scrollable view (and automatic fallback if WebGL is unavailable)
- **Blender Pipeline**: Customize the theater inside Blender using `blender/build_cinema_theater.py` and export `public/models/cinema-theater.glb`

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### Updating Your Content
- Edit portfolio text, projects, skills, or experience in `src/data/portfolio.ts`.
- Replace your photo at `public/assets/sandip-bhandari.jpg`.
- Replace your CV PDF at `public/assets/Sandip-Bhandari-CV.pdf`.

---

## Customizing the 3D Theater in Blender

See [`blender/README.md`](blender/README.md):
1. Run `blender/build_cinema_theater.py` in Blender (3.6 or 4.x).
2. Edit geometry, lighting, or materials in Blender.
3. Export as `.glb` to `public/models/cinema-theater.glb`.
4. Set `USE_CUSTOM_BLENDER_GLB: true` in `src/config/scene.ts`.

---

## Deploy Directly to `sandipbhandari.com.np` via GitHub Pages (Free)

1. Push this repository to GitHub (`main` branch):
   ```bash
   git init
   git add .
   git commit -m "Launch futuristic 3D cinema portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages**:
   - Under **Build and deployment → Source**, choose **GitHub Actions** (the workflow in `.github/workflows/deploy.yml` runs automatically on every push).
   - Under **Custom domain**, `public/CNAME` already sets `sandipbhandari.com.np`. Check **Enforce HTTPS** once DNS propagates.
3. Point your `.com.np` DNS (via Cloudflare free DNS configured in `register.com.np`) to GitHub Pages:
   - Add 4 **A records** for `@` (`sandipbhandari.com.np`):
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - Optional: Add a **CNAME record** for `www` → `<your-username>.github.io`.
