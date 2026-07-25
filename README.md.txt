# Semantic HTML & CSS Figma Exporter

Export Figma designs to semantic HTML/CSS, Tailwind CSS, or Bootstrap with responsive Flexbox layouts, live preview, and asset downloads.

## Features
- **Semantic Tag Mapping**: Automatically maps layers like `header`, `section`, `article`, `button`, and `h1-h4` to HTML tags.
- **Auto-Layout to Flexbox**: Translates Figma spacing, paddings, and align parameters directly to CSS Flexbox rules.
- **Asset Handling**: Images exported at `@2x` resolution with relative asset path references (`assets/image.png`).
- **Framework Support**: Toggle between Plain HTML/CSS, Tailwind CSS, and Bootstrap.
- **Live Preview Window**: Live iframe preview inside the Figma plugin popup.

## Installation & Setup

1. **Clone & Install Dependencies**
   ```bash
   git clone https://github.com/your-repo/figma-html-exporter.git
   cd figma-html-exporter
   npm install