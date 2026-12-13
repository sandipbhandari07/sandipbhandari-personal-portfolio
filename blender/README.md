# Blender 3D Movie Theater Pipeline

This folder contains **`build_cinema_theater.py`**, a ready-to-run Blender Python script that generates the futuristic 3D movie theater scene for Sandip Bhandari's portfolio.

## How to Customize in Blender

1. Install **Blender** (3.6 LTS or 4.x) from https://www.blender.org/.
2. Open Blender → switch to the **Scripting** tab → open `blender/build_cinema_theater.py` → click **Run Script** (▶).
3. You can also generate the `.glb` automatically from your terminal:
   ```bash
   blender --background --python blender/build_cinema_theater.py
   ```
4. Customize the architecture, seat materials, lighting, or add your own custom 3D props inside Blender.
5. Export your scene as **glTF 2.0 Binary (`.glb`)** to:
   ```
   public/models/cinema-theater.glb
   ```
   *(Make sure **+Y Up** and **Materials: Export** are checked.)*
6. Open `src/config/scene.ts` and switch:
   ```ts
   USE_CUSTOM_BLENDER_GLB: true
   ```
7. Push to GitHub — your custom Blender theater model will automatically load on `sandipbhandari.com.np`, while keeping the live interactive cinema screen, camera glides, project detail viewer, and CV download!
