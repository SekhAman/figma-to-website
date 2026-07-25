// src/code.ts

interface StyleProps {
  display?: string;
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  gap?: string;
  padding?: string;
  width?: string;
  height?: string;
  backgroundColor?: string;
  color?: string;
  fontSize?: string;
  fontWeight?: string;
  fontFamily?: string;
  textAlign?: string;
  borderRadius?: string;
  border?: string;
  boxShadow?: string;
  objectFit?: string;
}

interface IRNode {
  id: string;
  name: string;
  tag: string;
  type: string;
  textContext?: string;
  styles: StyleProps;
  attributes: Record<string, string>;
  children: IRNode[];
  imageRef?: { filename: string; bytes: Uint8Array };
}

figma.showUI(__html__, { width: 850, height: 600, themeColors: true });

figma.on('selectionchange', () => {
  parseAndSendSelection();
});

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'REFRESH') {
    await parseAndSendSelection();
  }
};

async function parseAndSendSelection() {
  const selection = figma.currentPage.selection;
  if (selection.length === 0) {
    figma.ui.postMessage({ type: 'SELECTION_EMPTY' });
    return;
  }

  const rootNode = selection[0];
  const exportedImages: { filename: string; bytes: Uint8Array }[] = [];
  const irTree = await parseNode(rootNode, exportedImages);

  figma.ui.postMessage({
    type: 'CODE_GENERATE',
    data: irTree,
    images: exportedImages
  });
}

// Map Figma layer names to Semantic HTML tags
function resolveSemanticTag(node: SceneNode): string {
  const name = node.name.toLowerCase().trim();
  
  if (name.startsWith('header')) return 'header';
  if (name.startsWith('nav')) return 'nav';
  if (name.startsWith('main')) return 'main';
  if (name.startsWith('section')) return 'section';
  if (name.startsWith('article')) return 'article';
  if (name.startsWith('footer')) return 'footer';
  if (name.startsWith('aside')) return 'aside';
  if (name.startsWith('button') || name.includes('btn')) return 'button';
  if (name.startsWith('h1')) return 'h1';
  if (name.startsWith('h2')) return 'h2';
  if (name.startsWith('h3')) return 'h3';
  if (name.startsWith('h4')) return 'h4';
  if (name.startsWith('p')) return 'p';
  if (name.startsWith('img') || name.startsWith('image')) return 'img';
  
  if (node.type === 'TEXT') return 'p';
  return 'div';
}

function rgbToHex(r: number, g: number, b: number, a: number = 1): string {
  const toHex = (n: number) => Math.round(n * 255).toString(16).padStart(2, '0');
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  return a < 1 ? `${hex}${toHex(a)}` : hex;
}

async function parseNode(
  node: SceneNode,
  exportedImages: { filename: string; bytes: Uint8Array }[]
): Promise<IRNode> {
  const tag = resolveSemanticTag(node);
  const styles: StyleProps = {};
  const attributes: Record<string, string> = {};
  const children: IRNode[] = [];
  let textContext: string | undefined = undefined;

  // Check if frame or rectangle is an image container
  let isImage = false;
  if ('fills' in node && Array.isArray(node.fills)) {
    const imageFill = node.fills.find(f => f.type === 'IMAGE' && f.visible !== false);
    if (imageFill) {
      isImage = true;
    }
  }

  if (isImage || tag === 'img') {
    const filename = `assets/${node.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${node.id.replace(':', '_')}.png`;
    try {
      const bytes = await node.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 2 } });
      exportedImages.push({ filename, bytes });
      attributes['src'] = filename;
      attributes['alt'] = node.name;
      styles.objectFit = 'cover';
    } catch (err) {
      console.error('Failed image export:', err);
    }

    return {
      id: node.id,
      name: node.name,
      tag: 'img',
      type: node.type,
      styles,
      attributes,
      children: []
    };
  }

  // Handle Text Nodes
  if (node.type === 'TEXT') {
    textContext = node.characters;
    styles.fontSize = `${node.fontSize as number}px`;
    styles.fontFamily = (node.fontName as FontName).family;
    
    const weightMap: Record<string, string> = {
      'Regular': '400', 'Medium': '500', 'SemiBold': '600', 'Bold': '700', 'Black': '900'
    };
    styles.fontWeight = weightMap[(node.fontName as FontName).style] || '400';

    if (node.textAlignHorizontal) {
      styles.textAlign = node.textAlignHorizontal.toLowerCase();
    }

    if (Array.isArray(node.fills) && node.fills.length > 0 && node.fills[0].type === 'SOLID') {
      const fill = node.fills[0] as SolidPaint;
      styles.color = rgbToHex(fill.color.r, fill.color.g, fill.color.b, fill.opacity);
    }
  }

  // Handle Frames & Auto Layout
  if ('layoutMode' in node) {
    const frameNode = node as FrameNode;

    if (frameNode.layoutMode !== 'NONE') {
      styles.display = 'flex';
      styles.flexDirection = frameNode.layoutMode === 'HORIZONTAL' ? 'row' : 'column';

      const alignMap: Record<string, string> = {
        'MIN': 'flex-start', 'CENTER': 'center', 'MAX': 'flex-end', 'SPACE_BETWEEN': 'space-between'
      };
      styles.justifyContent = alignMap[frameNode.primaryAxisAlignItems] || 'flex-start';
      styles.alignItems = alignMap[frameNode.counterAxisAlignItems] || 'flex-start';

      if (frameNode.itemSpacing > 0) {
        styles.gap = `${frameNode.itemSpacing}px`;
      }

      const pt = frameNode.paddingTop || 0;
      const pr = frameNode.paddingRight || 0;
      const pb = frameNode.paddingBottom || 0;
      const pl = frameNode.paddingLeft || 0;
      if (pt > 0 || pr > 0 || pb > 0 || pl > 0) {
        styles.padding = `${pt}px ${pr}px ${pb}px ${pl}px`;
      }
    }

    // Geometry / Background Fills
    if (Array.isArray(frameNode.fills) && frameNode.fills.length > 0 && frameNode.fills[0].type === 'SOLID') {
      const fill = frameNode.fills[0] as SolidPaint;
      styles.backgroundColor = rgbToHex(fill.color.r, fill.color.g, fill.color.b, fill.opacity);
    }

    if (frameNode.cornerRadius && typeof frameNode.cornerRadius === 'number' && frameNode.cornerRadius > 0) {
      styles.borderRadius = `${frameNode.cornerRadius}px`;
    }

    if ('strokes' in frameNode && frameNode.strokes.length > 0 && frameNode.strokes[0].type === 'SOLID') {
      const stroke = frameNode.strokes[0] as SolidPaint;
      const weight = frameNode.strokeWeight || 1;
      styles.border = `${weight}px solid ${rgbToHex(stroke.color.r, stroke.color.g, stroke.color.b)}`;
    }
  }

  // Width / Height handling
  if ('width' in node) {
    styles.width = `${Math.round(node.width)}px`;
  }
  if ('height' in node && tag !== 'p') {
    styles.height = `${Math.round(node.height)}px`;
  }

  // Recurse Children
  if ('children' in node) {
    for (const child of node.children) {
      if (child.visible) {
        children.push(await parseNode(child, exportedImages));
      }
    }
  }

  return {
    id: node.id,
    name: node.name,
    tag: resolveSemanticTag(node),
    type: node.type,
    textContext,
    styles,
    attributes,
    children
  };
}