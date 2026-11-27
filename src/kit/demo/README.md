# kit/demo — demo compositions

`KitDemoCompositions` registers three compositions that show all four glass tiers (card, pill, chip, sheet) on a coloured backdrop in all three built-in themes (midnight, light, mono), with a staggered one-shot shimmer:

| Id | Canvas |
| --- | --- |
| `Kit-Tokens-Demo` | 1920x1080 @ 60 fps (themes side by side) |
| `Kit-Tokens-Demo-Vertical` | 1080x1920 @ 60 fps (themes stacked) |
| `Kit-Tokens-Demo-30fps` | 1920x1080 @ 30 fps |

```bash
npx remotion studio src/kit/demo/entry.tsx
npx remotion still src/kit/demo/entry.tsx Kit-Tokens-Demo out.png --frame=72
```

`entry.tsx` registers only the kit demos (no video fonts, no network). They are also registered in `src/Root.tsx`. `TokensDemoView` is the pure view (takes `frame` and `canvas`); `TokensDemo` is the thin wrapper that reads the frame.
