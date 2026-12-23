# assets

Canonical branding sources and generated images for `open.system`.

## Layout

```text
assets/
├── branding/
│   ├── svg/           # canonical logo.svg, favicon.svg, square.svg, og.svg
│   └── png/           # rendered PNG outputs
├── svg-to-png.sh      # render every */svg/*.svg -> sibling */png/*.png
└── sync-assets.sh     # sync branding into packages/landing/public/
```

## Regenerating

```sh
assets/svg-to-png.sh
assets/sync-assets.sh
```

`svg-to-png.sh` requires `rsvg-convert`; `sync-assets.sh` additionally uses
ImageMagick when available to produce `favicon.ico`.

## Conventions

- Edit SVG sources, never generated PNGs.
- The glyph is the Phosphor `PiGauge` icon used by the web UI.
- Keep the brand monochrome: black/white surfaces with gray secondary text.
