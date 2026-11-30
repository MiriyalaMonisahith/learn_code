/**
 * Lightweight CSS rule & @media evaluator for deterministic Node/jsdom checks
 * where jsdom does not compute CSS layout/media queries natively.
 */

interface ParsedRule {
  selector: string;
  declarations: Record<string, string>;
  maxWidth?: number;
  minWidth?: number;
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function parseDeclarations(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of block.split(";")) {
    const colon = part.indexOf(":");
    if (colon === -1) continue;
    const prop = part.slice(0, colon).trim().toLowerCase();
    const val = part.slice(colon + 1).trim();
    if (prop && val) {
      out[prop] = val;
      if (prop === "list-style" && !out["list-style-type"]) {
        out["list-style-type"] = val.split(/\s+/)[0] ?? val;
      }
    }
  }
  return out;
}

export function parseCssRules(cssText: string): ParsedRule[] {
  const clean = stripComments(cssText);
  const rules: ParsedRule[] = [];
  let i = 0;

  while (i < clean.length) {
    const open = clean.indexOf("{", i);
    if (open === -1) break;
    const header = clean.slice(i, open).trim();

    // Find matching closing brace
    let depth = 1;
    let j = open + 1;
    while (j < clean.length && depth > 0) {
      if (clean[j] === "{") depth++;
      else if (clean[j] === "}") depth--;
      j++;
    }
    const body = clean.slice(open + 1, j - 1);

    if (header.startsWith("@media")) {
      const maxMatch = header.match(/max-width\s*:\s*(\d+)px/i);
      const minMatch = header.match(/min-width\s*:\s*(\d+)px/i);
      const maxWidth = maxMatch ? Number(maxMatch[1]) : undefined;
      const minWidth = minMatch ? Number(minMatch[1]) : undefined;
      const nested = parseCssRules(body);
      for (const r of nested) {
        rules.push({
          ...r,
          maxWidth: maxWidth ?? r.maxWidth,
          minWidth: minWidth ?? r.minWidth,
        });
      }
    } else if (!header.startsWith("@")) {
      const declarations = parseDeclarations(body);
      for (const sel of header.split(",")) {
        const trimmedSel = sel.trim();
        if (trimmedSel) {
          rules.push({ selector: trimmedSel, declarations });
        }
      }
    }

    i = j;
  }

  return rules;
}

export function computeCssProperty(
  cssText: string,
  el: Element,
  prop: string,
  viewportWidth: number
): string {
  const normalizedProp = prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`).toLowerCase();
  const rules = parseCssRules(cssText);
  let value = "";

  for (const rule of rules) {
    if (rule.maxWidth !== undefined && viewportWidth > rule.maxWidth) continue;
    if (rule.minWidth !== undefined && viewportWidth < rule.minWidth) continue;

    try {
      if (el.matches(rule.selector)) {
        if (normalizedProp in rule.declarations) {
          value = rule.declarations[normalizedProp];
        }
      }
    } catch {
      // ignore unsupported pseudo selectors like :hover
    }
  }

  const inlineStyle = (el as HTMLElement).style?.getPropertyValue(normalizedProp);
  if (inlineStyle) {
    value = inlineStyle;
  }

  return value;
}
