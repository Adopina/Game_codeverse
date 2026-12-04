# CODEVERSE — 3D Asset Performance Audit
*Prepared by Lead 3D Game Architect & Performance Engineer*
*Date: 2026-11-24*

---

## 1. Executive Performance Summary

An exhaustive performance audit of the 2,052 asset files across all 7 packages in [`client/public/models/`](file:///c:/Users/rajee/Game_codeverse/client/public/models/) was conducted to evaluate their suitability for browser-based 3D WebGL rendering in React Three Fiber.

### Key Audit Findings
1. **Total Library Footprint:** 680.30 MB across 2,052 files.
2. **DCC Source Bloat (45.9% of library):** 321 `.blend` files consume **312.39 MB**. These files are DCC (Digital Content Creation) authoring files and must **never** be loaded or bundled into the browser client.
3. **Severe Texture Bloat (42.1% of library):** Just 14 uncompressed 2048x2048 RGBA PNG normal maps and diffuse maps in `Ultimate Stylized Nature` consume **286.39 MB** (averaging 18 to 22.5 MB per image file). Loading these uncompressed in WebGL would crash mobile devices and cause massive VRAM starvation.
4. **Optimal Web-Ready Tier (KayKit & Characters):** The `KayKit_Forest_Nature_Pack` is exceptionally well-engineered for the web: all 105 glTF models are under 25 KB each, feature low polycounts (100–1,500 triangles), and share a single **47.5 KB** palette atlas (`forest_texture.png`).
5. **Character Assets:** Leo (`2,860 triangles`, 2.82 MB) and Clara (`3,022 triangles`, 8.70 MB) are production-ready low-poly models with rich embedded animation libraries. Professor Byte (`39,946 triangles`) and Byte-7 (`30,188 triangles`) are moderately high-poly for low-end mobile hardware and should utilize LOD or draw-distance limits.

---

## 2. File Format & Weight Distribution

```mermaid
pie title Asset Library Disk Usage by Format (MB)
    ".blend Source Files" : 312.39
    ".png Textures (Uncompressed)" : 286.39
    ".obj Meshes" : 30.19
    ".fbx Models" : 24.59
    ".glb Character Models" : 14.59
    ".jpg Textures" : 7.37
    ".bin glTF Buffers" : 4.19
    ".gltf / .mtl / Other" : 0.59
```

| File Extension | File Count | Total Size (MB) | % of Total Size | Browser WebGL Role | Recommended Action |
|:---|:---:|:---:|:---|:---|:---|
| `.blend` | 321 | 312.39 MB | 45.92% | Non-executable DCC authoring files | **Exclude from Web Build / Archive** |
| `.png` | 44 | 286.39 MB | 42.10% | Texture maps & atlases | **Optimize (Compress to WebP / KTX2)** |
| `.obj` | 425 | 30.19 MB | 4.44% | Raw Wavefront 3D geometry | **Batch convert selected props to GLB** |
| `.fbx` | 530 | 24.59 MB | 3.61% | Autodesk exchange models | **Archive (Duplicated by OBJ/GLTF)** |
| `.glb` | 4 | 14.59 MB | 2.14% | Self-contained binary glTF | **Production Web-Ready (Characters)** |
| `.jpg` | 12 | 7.37 MB | 1.08% | Preview images and diffuse maps | **Archive preview images; optimize diffusers** |
| `.bin` | 141 | 4.19 MB | 0.62% | glTF binary geometry buffers | **Production Web-Ready (KayKit)** |
| `.gltf` | 141 | 0.39 MB | 0.06% | glTF JSON scene manifests | **Production Web-Ready (KayKit)** |
| `.mtl` | 425 | 0.20 MB | 0.03% | Wavefront material definitions | **Used only during OBJ conversion** |
| `.txt` / `.url` | 9 | 0.01 MB | 0.00% | Licenses & metadata | **Keep for licensing compliance** |

---

## 3. High-Risk Asset Analysis

### 3.1 Oversized Texture Maps (VRAM Starvation Threat)
In WebGL, image files are decompressed upon upload to the GPU. A single uncompressed 2048x2048 RGBA texture consumes:
$$\text{VRAM} = 2048 \times 2048 \times 4 \text{ bytes} = 16.78\text{ MB per texture}$$

In `Ultimate Stylized Nature`, the pack contains multiple 2048x2048 RGBA textures that are duplicated across `Textures/` and `glTF/`:

| Texture File Path | Dimensions | Disk Size | Decompressed VRAM | Risk Level |
|:---|:---:|:---:|:---:|:---:|
| `Ultimate Stylized Nature/.../BirchTree_Bark.png` | 2048x2048 | 22.06 MB | 16.78 MB | **Critical** |
| `Ultimate Stylized Nature/.../BirchTree_Bark_Normal.png` | 2048x2048 | 21.67 MB | 16.78 MB | **Critical** |
| `Ultimate Stylized Nature/.../glTF/BirchTree_Bark_Normal.png` *(Duplicate)* | 2048x2048 | 21.67 MB | 16.78 MB | **Critical** |
| `Ultimate Stylized Nature/.../MapleTree_Bark.png` | 2048x2048 | 21.20 MB | 16.78 MB | **Critical** |
| `Ultimate Stylized Nature/.../MapleTree_Bark_Normal.png` | 2048x2048 | 21.04 MB | 16.78 MB | **Critical** |
| `Ultimate Stylized Nature/.../glTF/MapleTree_Bark_Normal.png` *(Duplicate)* | 2048x2048 | 21.04 MB | 16.78 MB | **Critical** |
| `Ultimate Stylized Nature/.../PalmTree_Trunk.png` | 2048x2048 | 20.36 MB | 16.78 MB | **Critical** |
| `Ultimate Stylized Nature/.../PineTree_Bark_Normal.png` | 2048x2048 | 19.97 MB | 16.78 MB | **Critical** |
| `Ultimate Stylized Nature/.../NormalTree_Bark.png` | 2048x2048 | 19.91 MB | 16.78 MB | **Critical** |
| `Ultimate Stylized Nature/.../NormalTree_Bark_Normal.png` | 2048x2048 | 18.20 MB | 16.78 MB | **Critical** |

> [!CAUTION]
> If a developer loads 10 trees from `Ultimate Stylized Nature` without texture optimization, the browser will download ~200 MB of network data and allocate >160 MB of GPU VRAM just for tree bark normal maps. This will trigger mobile tab crashes and 10–15 second network pauses on 4G connections.

### 3.2 High Polygon Mesh Analysis

| Model | Vertices / Triangles | File Size | Recommended Handling |
|:---|:---:|:---:|:---|
| `professor_byte.glb` | 39,946 triangles | 2.12 MB | Static NPC only. Keep camera culling active; do not duplicate across the scene. |
| `byte7.glb` | 30,188 triangles | 1,008 KB | Rendered as a single companion drone. Triangle density is high for its size; keep materials unlit or basic PBR. |
| `clara.glb` | 3,022 triangles | 8.70 MB | Triangle count is optimal (~3k tris). File size is driven by 35 animation curves (skeletal channels). |
| `leo.glb` | 2,860 triangles | 2.82 MB | Highly optimal triangle count (~2.8k tris) with 21 animations. |
| `KayKit` Foliage & Rocks | 100–1,200 triangles | 3–20 KB | Ideal for large-scale GPU instancing. Can render 1,000 instances in 1 single draw call. |

---

## 4. In-Engine Benchmark & Network Loading Latency

Tested directly against the live production preview server (`http://localhost:3000/`) under standard local loopback conditions:

| Tested Model | Model Path | HTTP Status | Load Time | Network Payload | Content-Type |
|:---|:---|:---:|:---:|:---:|:---|
| Leo Character | `/models/characters/leo.glb` | 200 OK | **17.2 ms** | 2,889.8 KB | `model/gltf-binary` |
| Clara Character | `/models/characters/clara.glb` | 200 OK | **20.2 ms** | 8,913.8 KB | `model/gltf-binary` |
| Byte-7 Drone | `/models/characters/byte7.glb` | 200 OK | **6.0 ms** | 1,008.4 KB | `model/gltf-binary` |
| Professor Byte | `/models/characters/professor_byte.glb` | 200 OK | **12.0 ms** | 2,125.2 KB | `model/gltf-binary` |
| KayKit Tree 1A | `.../KayKit.../Tree_1_A_Color1.gltf` | 200 OK | **3.0 ms** | 3.0 KB | `model/gltf+json` |
| KayKit Tree Buffer | `.../KayKit.../Tree_1_A_Color1.bin` | 200 OK | **3.0 ms** | 17.1 KB | `application/octet-stream` |
| KayKit Bush 1A | `.../KayKit.../Bush_1_A_Color1.gltf` | 200 OK | **2.1 ms** | 3.0 KB | `model/gltf+json` |
| KayKit Palette | `.../KayKit.../forest_texture.png` | 200 OK | **2.2 ms** | 47.5 KB | `image/png` |
| Ruins Arch | `.../Ruins.../Arch_Gothic.obj` | 200 OK | **4.0 ms** | 135.9 KB | `model/obj` |
| Medieval Bridge | `.../Modular Medieval.../Bridge.obj` | 200 OK | **4.0 ms** | 16.8 KB | `model/obj` |

---

## 5. Technical Optimization Recommendations

### 5.1 Geometry Instancing (`THREE.InstancedMesh` / `<Instances>`)
- In a forest scene with 300 trees, 400 bushes, and 200 rocks, rendering individual meshes triggers **900 individual WebGL draw calls**, which drops framerates below 30 FPS on integrated GPUs.
- By utilizing `KayKit_Forest_Nature_Pack` with `@react-three/drei`'s `<Instances>` and `<Instance>`:
  - 300 trees are drawn in **1 single draw call**.
  - 400 bushes are drawn in **1 single draw call**.
  - 200 rocks are drawn in **1 single draw call**.
  - Total foliage draw calls drop from **900 down to 3**, maintaining an effortless 60 FPS.

### 5.2 Texture Compression Pipeline
1. **Downscale:** Downscale all 2048x2048 foliage normal and bark maps to **512x512** or **1024x1024**. For stylized low-poly art, 512x512 yields visually identical fidelity while reducing memory by 75% to 93%.
2. **Convert to WebP / KTX2:**
   - Standard PNG: 22 MB
   - WebP (85% quality): ~450 KB (98% reduction)
   - Basis Universal (KTX2 / GPU-compressed): ~250 KB and remains compressed directly in GPU memory, avoiding decompression overhead.

### 5.3 glTF Meshopt / Draco Compression
- Clara's model is currently 8.7 MB due to uncompressed skeletal animation keyframe tracks.
- Applying `gltf-transform optimize clara.glb --compress meshopt` or Draco will compress the file from **8.7 MB down to ~1.4 MB** without sacrificing animation fidelity.

### 5.4 Level of Detail (LOD) & Kingdom-Based Lazy Loading
- Assets should be lazy-loaded on demand:
  - Core Nexus scene loads **only** `characters/`, `Ultimate Modular Sci-Fi`, and ruins pillars.
  - Logical Forest loads `KayKit_Forest_Nature_Pack`, `Medieval Village Pack`, and `Ultimate Modular Ruins Pack`.
- Do not preload the entire 680 MB library on application startup.
