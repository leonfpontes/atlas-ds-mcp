// Small helpers over the @babel/parser syntax tree, shared by validate.ts and usage-rules.ts.

export interface Loc {
  start: { line: number; column: number }
}
export interface Node {
  type: string
  loc?: Loc
  start?: number | null
  end?: number | null
  [key: string]: unknown
}

export const isNode = (x: unknown): x is Node =>
  typeof x === 'object' && x !== null && typeof (x as Node).type === 'string'

export function children(node: Node): Node[] {
  const out: Node[] = []
  for (const [key, value] of Object.entries(node)) {
    if (key === 'loc' || key === 'start' || key === 'end' || key === 'extra') continue
    if (Array.isArray(value)) {
      for (const item of value) if (isNode(item)) out.push(item)
    } else if (isNode(value)) {
      out.push(value)
    }
  }
  return out
}

export function walk(node: Node, visit: (node: Node) => void) {
  visit(node)
  for (const child of children(node)) walk(child, visit)
}

export const at = (node: Node) => ({
  line: node.loc?.start.line ?? 1,
  column: (node.loc?.start.column ?? 0) + 1,
})

/** Every string literal (and the static parts of template literals) under a node. */
export function strings(node: Node): { value: string; node: Node }[] {
  const out: { value: string; node: Node }[] = []
  walk(node, (n) => {
    if (n.type === 'StringLiteral') out.push({ value: n.value as string, node: n })
    if (n.type === 'TemplateElement')
      out.push({ value: (n.value as { cooked?: string; raw: string }).raw, node: n })
  })
  return out
}

/** The static string of a JSX attribute value: "x", {"x"} or {`x`}; undefined if dynamic. */
export function literalOf(value: Node | null): string | undefined {
  if (!value) return undefined
  if (value.type === 'StringLiteral') return value.value as string
  if (value.type === 'JSXExpressionContainer') {
    const e = value.expression as Node
    if (e.type === 'StringLiteral') return e.value as string
    if (e.type === 'TemplateLiteral' && (e.expressions as Node[]).length === 0) {
      return ((e.quasis as Node[])[0]?.value as { cooked?: string } | undefined)?.cooked ?? undefined
    }
  }
  return undefined
}
