#!/usr/bin/env node
/**
 * Free Texture Packer — pack images into a sprite sheet.
 *
 * Usage:
 *   node pack.js --input ./images --output ./out
 *   node pack.js --input ./images --output ./out --name my-atlas --width 1024
 *   node pack.js --input ./images --output ./out --exporter Pixi --padding 2
 *   node pack.js --files a.png b.png --output ./out
 *   node pack.js --help
 *   node pack.js --exporter-list
 */

const { packAsync } = require("free-tex-packer-core");
const fs = require("fs");
const path = require("path");

// ── helpers ──────────────────────────────────────────────────────────────────

const die = (msg) => { console.error(msg); process.exit(1); };

// ── exporters ────────────────────────────────────────────────────────────────

const EXPORTERS = [
  "JsonHash", "JsonArray", "XML", "Css", "OldCss", "Pixi",
  "GodotAtlas", "GodotTileset", "PhaserHash", "PhaserArray",
  "Phaser3", "Cocos2d", "Unreal", "Starling", "Spine",
  "UIKit", "Unity3D", "Egret2D",
];

const EXPORTER_LABELS = {
  JsonHash:     "JSON hash (frames as object)",
  JsonArray:    "JSON array (frames as array)",
  XML:          "Generic XML atlas",
  Css:          "Modern CSS sprite sheet",
  OldCss:       "Legacy CSS sprite sheet",
  Pixi:         "Pixi.js sprite sheet",
  GodotAtlas:   "Godot AtlasTexture",
  GodotTileset: "Godot TileSet",
  PhaserHash:   "Phaser 2 (hash)",
  PhaserArray:  "Phaser 2 (array)",
  Phaser3:      "Phaser 3",
  Cocos2d:      "Cocos2d sprite sheet (.plist)",
  Unreal:       "Unreal Engine Paper2D",
  Starling:     "Starling Framework",
  Spine:        "Spine atlas (.atlas)",
  UIKit:        "Apple UIKit plist",
  Unity3D:      "Unity sprite atlas",
  Egret2D:      "Egret 2D sprite sheet",
};

const FORMATS = ["png", "jpg", "webp"];

// ── option definitions ───────────────────────────────────────────────────────
//
// Each entry: { flag, type, key?, set?, help }
//   type: 'bool'       no value, calls set(value)
//   type: 'str|int|float'  consumes next arg, stores at cfg[key]
//   type: 'rest'       consumes remaining args (only for --files)

const OPTIONS = [
  { flag: "--help",           type: "bool",  help: "Show this help" },
  { flag: "-h",               type: "bool",  help: null },            // alias
  { flag: "--exporter-list",  type: "bool",  help: "List available exporters and exit" },
  { flag: "--allow-rotation", type: "bool",  key: "allowRotation", set: (c) => { c.allowRotation = true; },  help: "Allow 90° rotation for tighter packing" },
  { flag: "--no-trim",        type: "bool",  key: "allowTrim",     set: (c) => { c.allowTrim = false; },     help: "Disable transparent edge trimming" },
  { flag: "--power-of-two",   type: "bool",  key: "powerOfTwo",    set: (c) => { c.powerOfTwo = true; },      help: "Force power-of-two texture sizes" },
  { flag: "--input",          type: "str",   key: "input",                             help: "<dir>   Folder of images to pack (recursive)" },
  { flag: "--files",          type: "rest",  key: "files",                             help: "<p1..>  Individual image files to pack" },
  { flag: "--output",         type: "str",   key: "output", resolve: true,             help: "<dir>   Output directory (default: ./output)" },
  { flag: "--name",           type: "str",   key: "textureName",                      help: "<str>   Texture name (default: pack-result)" },
  { flag: "--width",          type: "int",                                            help: "<px>    Max texture width (default: 2048)" },
  { flag: "--height",         type: "int",                                            help: "<px>    Max texture height (default: 2048)" },
  { flag: "--padding",        type: "int",                                            help: "<px>    Padding between sprites (default: 2)" },
  { flag: "--exporter",       type: "str",                                            help: "<name>  Export format (default: JsonHash)" },
  { flag: "--packer",         type: "str",                                            help: "<name>  Packing algorithm (default: OptimalPacker)" },
  { flag: "--packer-method",  type: "str",   key: "packerMethod",                     help: "<m>     Pack method (auto-picked if not set)" },
  { flag: "--format",         type: "str",   key: "textureFormat",                    help: "<fmt>   Texture format: png, jpg, webp (default: png)" },
  { flag: "--scale",          type: "float",                                          help: "<n>     Scale output (default: 1)" },
  { flag: "--tinify",         type: "str",   key: "tinifyKey",                        help: "<key>   Tinify with TinyPNG using the given API key" },
];

// ── parseArgs ─────────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const cfg = {
    textureName: "pack-result",
    width: 2048,  height: 2048,  padding: 2,
    fixedSize: false,  powerOfTwo: false,  allowRotation: false,
    detectIdentical: true,  allowTrim: true,  trimMode: "trim",
    alphaThreshold: 0,  removeFileExtension: false,  prependFolderName: true,
    textureFormat: "png",  base64Export: false,  scale: 1,
    scaleMethod: "BILINEAR",  extrude: 0,
    packer: "OptimalPacker",  exporter: "JsonHash",  filter: "none",
    // packerMethod omitted → library picks default per packer
    // Non-pack-options (used by the script itself):
    input: null,  output: null,  files: [],
  };

  const map = new Map(OPTIONS.map((o) => [o.flag, o]));

  let i = 2;
  while (i < argv.length) {
    const token = argv[i];
    const def = map.get(token);

    if (!def) die(`Unknown option: ${token}\nUse --help for usage.`);

    switch (def.type) {
      case "bool":
        if (def.set) def.set(cfg);
        break;

      case "str":
      case "int":
      case "float": {
        const val = argv[++i];
        if (val === undefined) die(`${def.flag} requires a value.`);
        const k = def.key || token.slice(2);
        const cast =
          def.type === "int"   ? (v) => parseInt(v, 10) :
          def.type === "float" ? (v) => parseFloat(v)   :
                                 (v) => v;
        cfg[k] = def.resolve ? path.resolve(cast(val)) : cast(val);
        break;
      }

      case "rest":
        while (argv[i + 1] && !argv[i + 1].startsWith("--")) {
          cfg.files.push(path.resolve(argv[++i]));
        }
        break;
    }
    i++;
  }

  const seen = (f) => argv.includes(f);
  const help = seen("--help") || seen("-h");
  const exporterList = seen("--exporter-list");

  return { cfg, help, exporterList };
}

// ── help ──────────────────────────────────────────────────────────────────────

function showHelp() {
  const self = fs.readFileSync(__filename, "utf8");
  // Extract the first /** ... */ block (after shebang)
  const m = self.match(/\/\*\*[\s\S]*?\*\//);
  const header = m ? m[0]
    .replace(/^\/\*\*[\s\S]*?\n/, "")   // opening /**
    .replace(/\s*\*\/$/, "")            // closing */
    .replace(/^ \* ?/gm, "")            // strip leading " * "
    .trim() : "";

  console.log(header);
  console.log("\nOptions:");

  const maxFlag = Math.max(...OPTIONS.map((o) => o.flag.length));
  for (const { flag, help } of OPTIONS) {
    if (!help) continue;                             // skip aliases
    console.log(`  ${flag.padEnd(maxFlag + 2)} ${help}`);
  }
  console.log(`\n  --exporter-list to see all ${EXPORTERS.length} export formats.`);
}

function showExporters() {
  console.log(`Available exporters (${EXPORTERS.length}):\n`);
  for (const e of EXPORTERS) {
    console.log(`  ${e.padEnd(16)} ${EXPORTER_LABELS[e] || ""}`);
  }
  console.log(`\nUse: --exporter <name>`);
}

// ── collect images ────────────────────────────────────────────────────────────

function walk(dir, base = "", list = []) {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (fs.statSync(full).isDirectory()) {
      walk(full, base + entry + "/", list);
    } else {
      list.push({ path: (base || "") + entry, contents: fs.readFileSync(full) });
    }
  }
  return list;
}

function loadImages(cfg) {
  if (cfg.files.length > 0) {
    return cfg.files.map((f) => ({ path: path.basename(f), contents: fs.readFileSync(f) }));
  }
  if (cfg.input) {
    if (!fs.statSync(cfg.input).isDirectory()) die(`Not a directory: ${cfg.input}`);
    return walk(cfg.input);
  }
  die("No input specified. Use --input <dir> or --files <p1> <p2> ...\nUse --help for usage.");
}

// ── validate ──────────────────────────────────────────────────────────────────

function validate(cfg) {
  if (!EXPORTERS.includes(cfg.exporter)) {
    die(`Unknown exporter: ${cfg.exporter}\nUse --exporter-list to see available exporters.`);
  }
  if (!FORMATS.includes(cfg.textureFormat)) {
    die(`Unknown format: ${cfg.textureFormat}. Use: ${FORMATS.join(", ")}`);
  }
  if (cfg.tinifyKey) cfg.tinify = true;
}

// ── main ──────────────────────────────────────────────────────────────────────

(async () => {
  const { cfg, help, exporterList } = parseArgs(process.argv);

  if (help)           { showHelp();       return; }
  if (exporterList)   { showExporters();  return; }

  validate(cfg);

  const outDir = cfg.output || path.resolve("./output");
  const images = loadImages(cfg);
  if (images.length === 0) die("No images found.");

  console.log(`Packing ${images.length} image(s)...`);
  console.log(`  Exporter: ${cfg.exporter}`);
  console.log(`  Texture:  ${cfg.textureName}.${cfg.textureFormat}`);
  console.log(`  Max size: ${cfg.width}x${cfg.height}`);
  console.log(`  Rotation: ${cfg.allowRotation ? "on" : "off"}`);
  console.log(`  Trim:     ${cfg.allowTrim ? "on" : "off"}`);

  fs.mkdirSync(outDir, { recursive: true });
  const results = await packAsync(images, cfg);

  let totalBytes = 0;
  for (const f of results) {
    const out = path.join(outDir, f.name);
    fs.writeFileSync(out, f.buffer);
    totalBytes += f.buffer.length;
    console.log(`  → ${out}  (${f.buffer.length.toLocaleString()} bytes)`);
  }
  console.log(`Done — ${results.length} file(s), ${totalBytes.toLocaleString()} bytes total.`);
})().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
