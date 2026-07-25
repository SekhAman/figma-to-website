// Translation helpers included inside the HTML UI context (or modular script)

export interface FrameworkPreset {
  id: string;
  name: string;
  generate: (node: any) => { html: string; css?: string };
}

// Class Generator for Clean Plain CSS
export class PlainCSSGenerator {
  private cssRules: string[] = [];

  public generate(node: any): { html: string; css: string } {
    this.cssRules = [];
    const html = this.traverseNode(node);
    const css = this.cssRules.join('\n\n');
    return { html, css };
  }

  private traverseNode(node: any): string {
    const className = this.sanitizeClassName(node.name);
    this.buildCSSRule(className, node.styles);

    const attrStr = Object.entries(node.attributes || {})
      .map(([k, v]) => `${k}="${v}"`)
      .join(' ');
    
    const openAttr = attrStr ? ` ${attrStr}` : '';
    const classAttr = className ? ` class="${className}"` : '';

    if (node.tag === 'img') {
      return `<img${classAttr}${openAttr} />`;
    }

    const childrenHTML = node.children && node.children.length > 0
      ? node.children.map((c: any) => this.traverseNode(c)).join('\n')
      : (node.textContext || '');

    return `<${node.tag}${classAttr}${openAttr}>\n${this.indent(childrenHTML)}\n</${node.tag}>`;
  }

  private sanitizeClassName(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-');
  }

  private buildCSSRule(className: string, styles: Record<string, string>) {
    if (!styles || Object.keys(styles).length === 0) return;
    const rules = Object.entries(styles)
      .map(([prop, val]) => `  ${this.camelToKebab(prop)}: ${val};`)
      .join('\n');
    this.cssRules.push(`.${className} {\n${rules}\n}`);
  }

  private camelToKebab(str: string): string {
    return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase();
  }

  private indent(str: string): string {
    return str.split('\n').map(line => `  ${line}`).join('\n');
  }
}

// Class Generator for Tailwind CSS
export class TailwindGenerator {
  public generate(node: any): { html: string } {
    return { html: this.traverseNode(node) };
  }

  private traverseNode(node: any): string {
    const tailwindClasses = this.mapStylesToTailwind(node.styles);
    const classAttr = tailwindClasses.length ? ` class="${tailwindClasses.join(' ')}"` : '';

    const attrStr = Object.entries(node.attributes || {})
      .map(([k, v]) => `${k}="${v}"`)
      .join(' ');
    const openAttr = attrStr ? ` ${attrStr}` : '';

    if (node.tag === 'img') {
      return `<img${classAttr}${openAttr} />`;
    }

    const childrenHTML = node.children && node.children.length > 0
      ? node.children.map((c: any) => this.traverseNode(c)).join('\n')
      : (node.textContext || '');

    return `<${node.tag}${classAttr}${openAttr}>\n${this.indent(childrenHTML)}\n</${node.tag}>`;
  }

  private mapStylesToTailwind(styles: Record<string, string>): string[] {
    const classes: string[] = [];
    if (!styles) return classes;

    if (styles.display === 'flex') classes.push('flex');
    if (styles.flexDirection === 'row') classes.push('flex-row');
    if (styles.flexDirection === 'column') classes.push('flex-col');
    if (styles.justifyContent === 'center') classes.push('justify-center');
    if (styles.justifyContent === 'space-between') classes.push('justify-between');
    if (styles.alignItems === 'center') classes.push('items-center');

    if (styles.fontWeight === '700') classes.push('font-bold');
    if (styles.fontWeight === '600') classes.push('font-semibold');
    if (styles.textAlign === 'center') classes.push('text-center');

    // Gap and Padding mapping
    if (styles.gap) classes.push(`gap-[${styles.gap}]`);
    if (styles.padding) classes.push(`p-[${styles.padding}]`);
    if (styles.borderRadius) classes.push(`rounded-[${styles.borderRadius}]`);

    return classes;
  }

  private indent(str: string): string {
    return str.split('\n').map(line => `  ${line}`).join('\n');
  }
}