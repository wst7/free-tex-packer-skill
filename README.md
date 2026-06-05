# Free Texture Packer Skill

Pack multiple images into sprite sheets (texture atlases) using [free-tex-packer-core](https://github.com/odrick/free-tex-packer-core).

## Dependencies

| Package | Description |
|---------|-------------|
| [free-tex-packer-core](https://www.npmjs.com/package/free-tex-packer-core) | Core packing engine — merges, trims, rotates images and exports to 18 engine formats |

## Installation

### As an agent skill

```bash
skills add wst7/free-tex-packer-skill
```

After installation, run `npm install` inside the skill's directory. You can find it via:

```bash
skills ls
```

The model will automatically invoke this skill when you mention texture packing, sprite sheets, or game engine atlases.

### Standalone (clone & run)

```bash
git clone https://github.com/wst7/free-tex-packer-skill.git
cd free-tex-packer-skill
npm install
```

## Usage

```bash
# Pack a folder of images
node scripts/pack.js --input ./images --output ./out --name my-atlas

# Pack individual files
node scripts/pack.js --files a.png b.png --output ./out --exporter Pixi --allow-rotation

# Show all options
node scripts/pack.js --help

# List supported export formats
node scripts/pack.js --exporter-list
```

### Supported export formats (18)

| Format | Target |
|--------|--------|
| `JsonHash` | JSON hash (default) |
| `JsonArray` | JSON array |
| `Pixi` | Pixi.js |
| `PhaserHash` / `PhaserArray` / `Phaser3` | Phaser 2 / 3 |
| `Unity3D` | Unity |
| `GodotAtlas` / `GodotTileset` | Godot |
| `Cocos2d` | Cocos2d |
| `Spine` | Spine animation |
| `Unreal` | Unreal Engine Paper2D |
| `Starling` | Starling Framework |
| `Css` / `OldCss` | CSS sprite sheet |
| `XML` | Generic XML |
| `UIKit` | Apple UIKit |
| `Egret2D` | Egret 2D |

### Key options

| Option | Default | Description |
|--------|---------|-------------|
| `--input <dir>` | — | Image folder (recursive) |
| `--files <p1..>` | — | Individual files |
| `--output <dir>` | `./output` | Output directory |
| `--name <str>` | `pack-result` | Texture file name |
| `--width <px>` | `2048` | Max texture width |
| `--height <px>` | `2048` | Max texture height |
| `--padding <px>` | `2` | Space between sprites |
| `--exporter <n>` | `JsonHash` | Export format |
| `--allow-rotation` | off | Allow 90° rotation |
| `--no-trim` | off | Disable trimming |
| `--power-of-two` | off | Force power-of-two size |
| `--format <fmt>` | `png` | Texture format: png / jpg / webp |
| `--tinify <key>` | — | TinyPNG compression (needs API key) |

