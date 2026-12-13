"""
Futuristic 3D Movie Theater Generator for Blender (3.6 / 4.x)
=============================================================
Author: Built for Sandip Bhandari's 3D Cinema Portfolio

HOW TO USE IN BLENDER:
1. Open Blender (3.6 or 4.x).
2. Switch to the 'Scripting' workspace -> Click 'Open' -> Select this file.
3. Click 'Run Script' (Play icon).
   - Builds the complete futuristic movie theater with PBR materials:
     * Curved IMAX screen & matte bezel
     * 5-tier stadium seating (40 sculpted cinema chairs + armrests)
     * Illuminated amber aisle & step strips
     * Ribbed sci-fi acoustic walls with neon accent strips
     * Rear projection booth + projector lens
     * 3 flanking project poster lightboxes
     * Studio cinema lighting & camera rig
4. Customize colors, seats, architecture, or add props freely in Blender!
5. Export directly to `public/models/cinema-theater.glb` (the script also
   attempts an automatic glTF Binary export if run from the repo folder).
6. In `src/config/scene.ts`, set `USE_CUSTOM_BLENDER_GLB: true`.

HEADLESS CLI USAGE:
    blender --background --python blender/build_cinema_theater.py
"""

import math
import os
import bpy


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in list(bpy.data.meshes):
        bpy.data.meshes.remove(block)
    for mat in list(bpy.data.materials):
        bpy.data.materials.remove(mat)


def make_collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def link_to_collection(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def make_pbr_material(name, base_color, roughness=0.5, metallic=0.2, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None and emission_strength > 0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = (*emission, 1.0)
    return mat


def add_box(name, loc, dims, mat, col, rot=(0.0, 0.0, 0.0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    obj.data.materials.append(mat)
    link_to_collection(obj, col)
    return obj


def build_theater():
    clear_scene()

    col_arch = make_collection("Architecture")
    col_seats = make_collection("TieredSeating")
    col_screen = make_collection("CurvedScreen")
    col_lights = make_collection("Lighting")

    # Materials (Blender uses Z-up; glTF exporter auto-converts Y-up cleanly!)
    mat_floor = make_pbr_material("TheaterFloor", (0.035, 0.05, 0.085), roughness=0.8, metallic=0.25)
    mat_wall = make_pbr_material("AcousticWall", (0.03, 0.045, 0.08), roughness=0.78, metallic=0.3)
    mat_rib = make_pbr_material("AcousticRib", (0.065, 0.095, 0.15), roughness=0.45, metallic=0.6)
    mat_seat_fabric = make_pbr_material("VelvetSeat", (0.10, 0.14, 0.24), roughness=0.7, metallic=0.15)
    mat_seat_metal = make_pbr_material("SeatMetal", (0.06, 0.08, 0.13), roughness=0.35, metallic=0.75)
    mat_cyan = make_pbr_material("NeonCyan", (0.18, 0.83, 0.75), roughness=0.2, metallic=0.1, emission=(0.18, 0.83, 0.75), emission_strength=3.0)
    mat_amber = make_pbr_material("NeonAmber", (0.96, 0.65, 0.14), roughness=0.2, metallic=0.1, emission=(0.96, 0.65, 0.14), emission_strength=2.5)
    mat_violet = make_pbr_material("NeonViolet", (0.65, 0.55, 0.98), roughness=0.2, metallic=0.1, emission=(0.65, 0.55, 0.98), emission_strength=2.2)

    # Note: In Blender Z is Up, Y is Forward (front screen at Y = +7.65, rear booth at Y = -12.1)
    # 1. Outer Shell (Floor, Walls, Ceiling, Stage)
    add_box("Floor", (0, -1.5, -0.1), (18.5, 23.0, 0.2), mat_floor, col_arch)
    add_box("Ceiling", (0, -1.5, 7.8), (18.5, 23.0, 0.4), mat_wall, col_arch)
    add_box("Wall_Left", (-9.0, -1.5, 3.8), (0.4, 23.0, 8.2), mat_wall, col_arch)
    add_box("Wall_Right", (9.0, -1.5, 3.8), (0.4, 23.0, 8.2), mat_wall, col_arch)
    add_box("Wall_Front", (0, 8.5, 3.8), (18.5, 0.4, 8.2), mat_wall, col_arch)
    add_box("Wall_Back", (0, -13.0, 3.8), (18.5, 0.4, 8.2), mat_wall, col_arch)

    # Front stage & cyan accent trim
    add_box("Front_Stage", (0, 6.1, 0.12), (14.2, 3.6, 0.24), mat_rib, col_arch)
    add_box("Stage_LED_Strip", (0, 4.3, 0.25), (14.2, 0.06, 0.04), mat_cyan, col_arch)

    # Screen backing frame (actual dynamic screen is rendered live in Three.js)
    add_box("Screen_Bezel_Frame", (0, 7.83, 3.25), (12.3, 0.28, 5.75), mat_seat_metal, col_screen)
    add_box("Screen_Top_LED", (0, 7.63, 5.97), (11.9, 0.06, 0.06), mat_cyan, col_screen)
    add_box("Screen_Bottom_LED", (0, 7.63, 0.53), (11.9, 0.06, 0.06), mat_cyan, col_screen)

    # 2. Tiered Stadium Risers & 40 Sculpted Cinema Seats
    seat_cols = [-4.65, -3.55, -2.45, -1.35, 1.35, 2.45, 3.55, 4.65]
    for r in range(5):
        z_height = r * 0.44
        y_pos = -(0.2 + r * 1.95)
        add_box(f"Riser_{r+1}", (0, y_pos, z_height * 0.5), (14.8, 1.92, max(0.18, z_height + 0.16)), mat_floor, col_arch)
        add_box(f"Riser_LED_{r+1}", (0, y_pos + 0.95, z_height + 0.09), (12.4, 0.03, 0.025), mat_amber, col_arch)

        for c_idx, x_pos in enumerate(seat_cols):
            base_z = z_height + 0.1
            add_box(f"Seat_Base_R{r+1}_C{c_idx+1}", (x_pos, y_pos, base_z + 0.2), (0.56, 0.54, 0.36), mat_seat_metal, col_seats)
            add_box(f"Seat_Cushion_R{r+1}_C{c_idx+1}", (x_pos, y_pos + 0.04, base_z + 0.43), (0.72, 0.62, 0.14), mat_seat_fabric, col_seats)
            add_box(f"Seat_Back_R{r+1}_C{c_idx+1}", (x_pos, y_pos - 0.22, base_z + 0.88), (0.72, 0.15, 0.86), mat_seat_fabric, col_seats, rot=(-0.14, 0, 0))
            add_box(f"Seat_ArmL_R{r+1}_C{c_idx+1}", (x_pos - 0.39, y_pos - 0.02, base_z + 0.6), (0.09, 0.56, 0.1), mat_seat_metal, col_seats)
            add_box(f"Seat_ArmR_R{r+1}_C{c_idx+1}", (x_pos + 0.39, y_pos - 0.02, base_z + 0.6), (0.09, 0.56, 0.1), mat_seat_metal, col_seats)

    # 3. Futuristic Acoustic Ribs & Neon Strips
    for idx in range(11):
        y_rib = 6.2 - idx * 1.68
        add_box(f"Rib_Left_{idx}", (-8.65, y_rib, 3.7), (0.32, 0.52, 7.2), mat_rib, col_arch, rot=(0, 0, -0.12))
        add_box(f"Rib_Left_LED_{idx}", (-8.48, y_rib - 0.26, 3.7), (0.04, 0.04, 6.4), mat_cyan, col_arch)
        add_box(f"Rib_Right_{idx}", (8.65, y_rib, 3.7), (0.32, 0.52, 7.2), mat_rib, col_arch, rot=(0, 0, 0.12))
        add_box(f"Rib_Right_LED_{idx}", (8.48, y_rib - 0.26, 3.7), (0.04, 0.04, 6.4), mat_violet, col_arch)
        add_box(f"Ceiling_Beam_{idx}", (0, y_rib, 7.45), (17.2, 0.42, 0.26), mat_rib, col_arch)

    # 4. Rear Projection Booth
    add_box("Projection_Booth", (0, -12.1, 5.4), (5.4, 1.4, 2.1), mat_rib, col_arch)
    add_box("Projector_Lens", (0, -11.38, 5.4), (1.6, 0.08, 0.55), mat_cyan, col_arch)

    # 5. Poster Lightbox Frames
    add_box("Poster_Frame_1", (-6.95, 5.8, 2.55), (1.85, 0.14, 2.55), mat_seat_metal, col_arch, rot=(0, 0, -0.35))
    add_box("Poster_Frame_2", (6.95, 5.8, 2.55), (1.85, 0.14, 2.55), mat_seat_metal, col_arch, rot=(0, 0, 0.35))
    add_box("Poster_Frame_3", (-8.35, 3.4, 2.65), (1.85, 0.14, 2.55), mat_seat_metal, col_arch, rot=(0, 0, -math.pi / 2))

    # 6. Camera (First-Person VIP Seat POV) & Cinema Lights
    bpy.ops.object.camera_add(location=(0, -3.85, 2.38), rotation=(math.radians(94), 0, 0))
    cam = bpy.context.active_object
    cam.name = "VIP_Seat_POV_Camera"
    cam.data.lens = 28
    bpy.context.scene.camera = cam
    link_to_collection(cam, col_lights)

    bpy.ops.object.light_add(type="SPOT", location=(0, -9.5, 6.6), rotation=(math.radians(70), 0, 0))
    spot = bpy.context.active_object
    spot.data.energy = 800
    spot.data.color = (0.75, 0.93, 1.0)
    link_to_collection(spot, col_lights)

    # Optional automatic GLB export into public/models/cinema-theater.glb
    script_dir = os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else os.getcwd()
    out_dir = os.path.normpath(os.path.join(script_dir, "..", "public", "models"))
    if os.path.isdir(out_dir):
        out_path = os.path.join(out_dir, "cinema-theater.glb")
        bpy.ops.export_scene.gltf(
            filepath=out_path,
            export_format="GLB",
            export_yup=True,
            export_materials="EXPORT",
        )
        print(f"[Cinema Portfolio] Exported Blender GLB to: {out_path}")


if __name__ == "__main__":
    build_theater()
