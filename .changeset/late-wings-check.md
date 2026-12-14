---
"@slash-universe/internal-app": major
---

Canvas toolbar, Playground: The canvas's components all start with Canvas, and the design system's own playground drops it. Toolbar is now CanvasToolbar, with CanvasToolbarTools, CanvasToolbarTool, CanvasToolbarSeparator and canvasToolbarStyles; CanvasPlayground is now Playground, with PlaygroundProps. Their pages moved to canvas-toolbar and playground; the old names stay as aliases, so earlier lines still lead to them.
