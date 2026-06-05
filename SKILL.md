---
name: free-tex-packer
description: >
  Pack multiple images into sprite sheets / texture atlases using free-tex-packer-core.
  Use this skill whenever the user mentions texture packing, sprite sheets,
  sprite atlases, packing images for game engines (Pixi.js, Phaser, Unity3D,
  Godot, Cocos2d, Spine, Unreal, Starling, Egret), or combining images into
  texture atlases. Even if the user doesn't explicitly say "free-tex-packer,"
  use this skill for any sprite/texture packing workflow.
---

# Free Texture Packer

Pack images into sprite sheets using the `free-tex-packer-core` library.
Wraps the core library directly (not the CLI), giving full access to custom
exporters, async API, and all pack options.

## Execution workflow

### Step 1: Gather requirements

Ask the user (use defaults for anything they don't specify):

| Item | Default |
|------|---------|
| **Images** — which files/folders to pack | *required* |
| **Output directory** | `./output` |
| **Texture name** | `pack-result` |
| **Atlas size** (max W×H) | `2048 × 2048` |
| **Padding** between sprites | `2` |
| **Export format** | `JSON (hash)` — see exporter table |
| **Allow rotation** | `false` |
| **Trim transparent edges** | `true` |

### Step 2: Run the bundled pack script

The script lives at `scripts/pack.js` inside this skill's directory. The skill
directory is the folder containing this SKILL.md (the model can derive it from
the loaded skill path). Run the script directly from there:

```bash
node "${SKILL_DIR}/scripts/pack.js" \
  --input /absolute/path/to/images \
  --output /absolute/path/to/output \
  --name my-atlas \
  --exporter JsonHash \
  --width 2048 --height 2048 \
  --padding 2
```

Or pack individual files:

```bash
node "${SKILL_DIR}/scripts/pack.js" \
  --files /path/to/a.png /path/to/b.png \
  --output ./out \
  --name sprites \
  --exporter Pixi \
  --allow-rotation
```

> **How to find `SKILL_DIR`:** the model knows the filesystem path of the loaded
> SKILL.md. Use `dirname` of that path as `SKILL_DIR`. For example, if the skill
> is at `/Users/me/project/skills/free-tex-packer/SKILL.md`, then `SKILL_DIR` is
> `/Users/me/project/skills/free-tex-packer`.

**Full CLI reference** (`node "${SKILL_DIR}/scripts/pack.js" --help`):

| Flag | Description | Default |
|------|-------------|---------|
| `--input <dir>` | Folder of images (recursive) | — |
| `--files <p1> <p2>` | Individual image paths | — |
| `--output <dir>` | Output directory | `./output` |
| `--name <str>` | Texture file name | `pack-result` |
| `--width <px>` | Max texture width | `2048` |
| `--height <px>` | Max texture height | `2048` |
| `--padding <px>` | Pixels between sprites | `2` |
| `--allow-rotation` | Enable 90° rotation | off |
| `--no-trim` | Disable trimming | (trim on) |
| `--power-of-two` | Force POT sizes | off |
| `--exporter <name>` | Export format (see table) | `JsonHash` |
| `--exporter-list` | List available exporters | — |
| `--packer <name>` | Packing algorithm | `OptimalPacker` |
| `--packer-method <m>` | Pack method | auto |
| `--format <fmt>` | Texture format: png/jpg/webp | `png` |
| `--scale <n>` | Scale output | `1` |
| `--tinify <key>` | Tinify with TinyPNG | — |
| `--help` | Show usage | — |

**Rules:**
- Always use **absolute paths** or paths relative to the working directory.
- Determine `SKILL_DIR` from the loaded skill's filesystem path (the directory
  containing this SKILL.md).
- Map user-friendly exporter names to core names using the table below.

### Step 3: Install dependency

The skill bundles a `package.json` in its root directory. Install the dependency
once, inside the skill directory itself:

```bash
cd "${SKILL_DIR}" && npm install
```

Node will resolve `free-tex-packer-core` from
`${SKILL_DIR}/node_modules/` automatically because `scripts/pack.js` lives
under the same tree.

Verify:

```bash
node -e "require('${SKILL_DIR}/node_modules/free-tex-packer-core')" && echo "OK"
```

> If the skill was already installed (node_modules exists), skip this step.

### Step 4: Report results

List generated files (typically a `.png` texture + a `.json`/`.xml`/`.css` data
file) with their sizes.

---

## Exporter names

Map user requests to the `exporter` option in core:

| User says | `exporter` value | Output |
|-----------|-----------------|--------|
| JSON hash, JSON object | `JsonHash` | `{frames: {"name": {...}}}` |
| JSON array | `JsonArray` | `{frames: [{...}]}` |
| XML | `XML` | Generic XML atlas |
| CSS modern | `Css` | Modern CSS sprites |
| CSS old / legacy CSS | `OldCss` | Legacy CSS sprites |
| Pixi.js | `Pixi` | Pixi.js sprite sheet |
| Phaser 2 hash | `PhaserHash` | Phaser 2 hash format |
| Phaser 2 array | `PhaserArray` | Phaser 2 array format |
| Phaser 3 | `Phaser3` | Phaser 3 sprite sheet |
| Spine | `Spine` | Spine animation atlas |
| Cocos2d | `Cocos2d` | Cocos2d sprite sheet |
| Unreal / Unreal Engine | `Unreal` | Unreal paper2D |
| Starling | `Starling` | Starling Framework |
| Unity / Unity3D | `Unity3D` | Unity sprite atlas |
| Godot atlas | `GodotAtlas` | Godot AtlasTexture |
| Godot tileset | `GodotTileset` | Godot TileSet |
| UIKit | `UIKit` | Apple UIKit plist |
| Egret | `Egret2D` | Egret 2D sprite sheet |

---

## packOptions reference

### Appearance

| Option | Type | Default | Notes |
|--------|------|---------|-------|
| `textureName` | string | `"pack-result"` | Output file name stem |
| `suffix` | string | `"-"` | Separator for multi-sprite output |
| `suffixInitialValue` | number | `0` | Starting suffix number |
| `width` | number | `2048` | Max single texture width |
| `height` | number | `2048` | Max single texture height |
| `fixedSize` | boolean | `false` | Force exact dimensions |
| `powerOfTwo` | boolean | `false` | Force POT dimensions |
| `padding` | number | `0` | Pixels between sprites |
| `extrude` | number | `0` | Extrude border pixels |
| `allowRotation` | boolean | `true` | Allow 90° rotation |
| `detectIdentical` | boolean | `true` | Deduplicate identical images |
| `allowTrim` | boolean | `true` | Trim transparent edges |
| `trimMode` | `"trim"` \| `"crop"` | `"trim"` | Trim or crop |
| `alphaThreshold` | number | `0` | Alpha threshold for trim |
| `removeFileExtension` | boolean | `false` | Strip extensions from frame names |
| `prependFolderName` | boolean | `true` | Prepend folder to frame names |

### Output

| Option | Type | Default | Notes |
|--------|------|---------|-------|
| `textureFormat` | `"png"` \| `"jpg"` \| `"webp"` | `"png"` | Output image format |
| `base64Export` | boolean | `false` | Embed base64 in atlas |
| `scale` | number | `1` | Scale positions in atlas data |
| `scaleMethod` | string | `"BILINEAR"` | `BILINEAR`, `NEAREST_NEIGHBOR`, `BICUBIC`, `HERMITE`, `BEZIER` |

### Packer

| Option | Type | Default | Notes |
|--------|------|---------|-------|
| `packer` | string | `"MaxRectsBin"` | `MaxRectsBin`, `MaxRectsPacker`, `OptimalPacker` (recommended) |
| `packerMethod` | string | `"BestShortSideFit"` | See below |

**Methods by packer:**

| Packer | Methods |
|--------|---------|
| `MaxRectsBin` | `BestShortSideFit`, `BestLongSideFit`, `BestAreaFit`, `BottomLeftRule`, `ContactPointRule` |
| `MaxRectsPacker` | `Smart`, `Square`, `SmartSquare`, `SmartArea`, `SquareArea`, `SmartSquareArea` |

### TinyPNG

| Option | Type | Default |
|--------|------|---------|
| `tinify` | boolean | `false` |
| `tinifyKey` | string | `""` |

### Filter

| Option | Type | Default |
|--------|------|---------|
| `filter` | string | `"none"` — or `"grayscale"`, `"mask"` |

---

## Custom exporter

When the built-in exporters don't fit, pass an object as `exporter`:

```js
const exporter = {
  fileExt: "json",       // output file extension
  content: `...`,        // mustache template string, or
  // template: "./path/to/template.mst"  // template file path
};

const options = { ..., exporter };
```

The template receives three objects:

**`rects`** (array) — each sprite:
| Field | Description |
|-------|-------------|
| `name` | Sprite name |
| `frame` | `{x, y, w, h, hw, hh}` — position and half-size in atlas |
| `rotated` | `true` if rotated |
| `trimmed` | `true` if trimmed |
| `spriteSourceSize` | `{x, y, w, h}` |
| `sourceSize` | `{w, h}` — original dimensions |
| `first` / `last` | Boolean flags for iteration |

**`config`** (object) — atlas metadata:
| Field | Description |
|-------|-------------|
| `imageWidth`, `imageHeight` | Texture dimensions |
| `imageName` | Texture filename |
| `scale` | Scale factor |
| `format` | Texture format string |
| `base64Export` | Boolean |
| `base64Prefix` | Data URI prefix |
| `imageData` | Base64-encoded image |

**`appInfo`** (object): `{displayName, version, url}`

Example custom template:
```js
const exporter = {
  fileExt: "json",
  content: `{
  "frames": {
    {{#rects}}
    "{{{name}}}": {
      "frame": {"x":{{frame.x}},"y":{{frame.y}},"w":{{frame.w}},"h":{{frame.h}}},
      "rotated": {{rotated}},
      "trimmed": {{trimmed}},
      "sourceSize": {"w":{{sourceSize.w}},"h":{{sourceSize.h}}}
    }{{^last}},{{/last}}
    {{/rects}}
  },
  "meta": {
    "image": "{{config.imageName}}",
    "size": {"w":{{config.imageWidth}},"h":{{config.imageHeight}}},
    "scale": {{config.scale}}
  }
}`
};
```

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| `Cannot find module 'free-tex-packer-core'` | Not installed | `npm install free-tex-packer-core` |
| `ENOENT` reading an image | Wrong path | Use `path.resolve()` for absolute paths |
| `packAsync is not a function` | Old version | `npm install free-tex-packer-core@latest` |
| Atlas too small / sprites missing | `width`/`height` too small or `fixedSize: true` | Increase dimensions or set `fixedSize: false` |
| Output image blank/corrupt | Invalid input format | Ensure images are PNG/JPG; the library uses Jimp |
| Build hangs | Large images with `OptimalPacker` | Switch to `MaxRectsBin` for speed |
