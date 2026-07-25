# Semantic HTML & CSS Figma Exporter

## 📖 How to Use (Step-by-Step)

Follow this guide to convert your Figma designs into semantic, responsive HTML/CSS code.

---

### Step 1: Prepare Your Figma Design

To generate clean, responsive Flexbox code without absolute positioning, follow these layer-naming and layout practices in Figma:

#### 1. Use Figma Auto Layout
- Select any frame or layer group and press **`Shift + A`** to enable **Auto Layout**.
- Set layout direction (Horizontal or Vertical), gap, padding, and alignment.
- *Why?* Auto Layout properties map 1:1 to CSS `flexbox` (`flex-direction`, `gap`, `padding`, `justify-content`, `align-items`). Non-Auto Layout frames will default to standard div layout.

#### 2. Name Layers Semantically
The plugin reads layer names to assign proper HTML elements instead of defaulting everything to `<div>`:

| Figma Layer Name | Exported HTML Tag |
| :--- | :--- |
| `header` or `Header` | `<header>` |
| `nav` or `Navigation` | `<nav>` |
| `main` | `<main>` |
| `section` or `Section 1` | `<section>` |
| `article` or `Card` | `<article>` |
| `footer` | `<footer>` |
| `aside` or `Sidebar` | `<aside>` |
| `button` or `btn-primary` | `<button>` |
| `h1`, `h2`, `h3`, `h4` | `<h1>`, `<h2>`, `<h3>`, `<h4>` |
| `p` or `text-body` | `<p>` |
| `img` or `image-hero` | `<img src="assets/..." />` |

*Note: Any unmapped layer name defaults to `<div>` for containers or `<p>` for text elements.*

#### 3. Prepare Image Assets
- Mark rectangle fills or frame layers containing image fills, or prefix their layer names with `img` or `image`.
- The plugin will automatically package these images into an `assets/` subfolder at **2x resolution** for crisp display on high-DPI/Retina screens.

---

### Step 2: Open and Run the Plugin

1. **Select Canvas Element**: On your Figma canvas, click on the Frame, Component, or Section you want to export.
2. **Launch Plugin**:
   - Right-click anywhere on the canvas $\rightarrow$ **Plugins** $\rightarrow$ **Development** $\rightarrow$ **Semantic HTML/CSS Exporter**.
   - *Alternative Shortcut*: Press `Cmd + /` (macOS) or `Ctrl + /` (Windows), type `Semantic HTML/CSS Exporter`, and press `Enter`.

---

### Step 3: Inspect Code & Live Preview

Once the plugin window opens, you will see a side-by-side split view:

1. **Live Preview Pane (Left/Top)**:
   - Renders an interactive preview of your HTML and CSS in real-time.
   - Allows you to spot-check alignment, text sizing, and color rendering against your Figma canvas before saving.

2. **Code Inspector (Right/Bottom)**:
   - Switch between the **HTML** and **CSS** tabs to inspect markup and styles.
   - All CSS rules match clean, kebab-case class names generated from your layer names.

3. **Select Framework Preset**:
   - Locate the **Target Framework** dropdown menu at the top menu bar.
   - Choose your preferred target:
     - **Plain HTML + CSS**: Standalone HTML structure with an external CSS stylesheet.
     - **Tailwind CSS**: HTML markup pre-configured with Tailwind utility classes (`flex`, `flex-col`, `gap-[16px]`, `font-bold`).
     - **Bootstrap 5**: HTML markup formatted for Bootstrap flex utilities.

4. **Updating Selection**:
   - If you modify layout, colors, or layer names on the Figma canvas while the plugin is open, click the **`↻ Refresh Selection`** button to update the preview.

---

### Step 4: Export & Download Assets

1. Click the blue **`Download Code & Assets`** button in the top right corner.
2. The plugin will export a folder containing:
   ```text
   exported-design/
   ├── index.html        # Clean semantic HTML structure
   ├── styles.css        # External stylesheet (if using Plain HTML/CSS)
   └── assets/           # Exported images referenced with relative paths
       ├── hero_image.png
       └── logo.png
