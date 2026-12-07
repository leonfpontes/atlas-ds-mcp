// The Atlas usage rules that validate_screen can check from the file alone. Each one is a rule of
// the manifest (same id), read from the syntax tree, never from regular expressions over the text.
// They report only what the code shows for sure: when a value is dynamic (variant={v}, a spread,
// a branch of a condition) the rule stays silent. Why 10 of the 12 rules: docs/adr/0006.

import { children, isNode, literalOf, strings, walk, type Node } from './ast.js'

export const USAGE_RULE_IDS = [
  'one-primary-action',
  'status-color-icon-text',
  'visible-labels',
  'confirm-destructive',
  'borders-not-shadows',
  'no-pills',
  'amber-means-example',
  'labels-say-what-happens',
] as const
export type UsageRuleId = (typeof USAGE_RULE_IDS)[number]

/** The manifest rules validate_screen does not check, because they need judgment. */
export const UNCHECKED_RULE_IDS = ['tables-for-data', 'toast-confirms-alert-explains'] as const

export interface UsageContext {
  code: string
  /** The Atlas export a JSX element renders ("Button", "DialogContent"), or undefined. */
  atlasName(opening: Node): string | undefined
  /** An icon: imported from an icon package, an <svg>, or a name ending in Icon. */
  isIcon(opening: Node): boolean
  report(node: Node, rule: UsageRuleId, message: string, fix: string): void
}

interface Element {
  node: Node
  opening: Node
  name: string
  atlas: string | undefined
  /** Every node from the program down to the element, nearest last. */
  ancestors: Node[]
}

const STATUS_VARIANTS = new Set(['success', 'warning', 'info', 'destructive'])
const VAGUE_LABELS = new Set(['ok', 'okay', 'submit', 'yes', 'no', 'click here', 'click', 'here'])
const OVERLAY_CONTENT = new Set([
  'DialogContent',
  'SheetContent',
  'HoverCardContent',
  'SelectContent',
  'TooltipContent',
  'PopoverContent',
  'DropdownMenuContent',
  'ContextMenuContent',
  'MenubarContent',
  'CommandDialog',
  'Toaster',
])
const CONTROLS = new Set([
  'Button',
  'Badge',
  'Input',
  'Textarea',
  'SelectTrigger',
  'ToggleGroupItem',
  'TabsTrigger',
  'TabsList',
])
const NATIVE_CONTROLS = new Set(['button', 'input', 'select', 'textarea'])
const SHADOW =
  /^(?:shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl|inner))?|shadow-\[[^\]]+\]|drop-shadow(?:-(?:xs|sm|md|lg|xl|2xl))?|drop-shadow-\[[^\]]+\]|inset-shadow(?:-(?:2xs|xs|sm))?)$/
const WARNING_SURFACE =
  /^(?:bg|border(?:-[trblxyse])?|ring|ring-offset|from|via|to|outline|divide|decoration|shadow)-warning(?:\/\d+)?$/
const EXAMPLE_WORDS = /\b(?:example|sample|demo|dummy|mock|placeholder)\b/i
const PADDING_X = /^-?(?:px|pl|pr|ps|pe)-/

/** A class as Tailwind applies it: without variants (hover:, md:) and the ! of important. */
const bare = (cls: string) => (cls.split(':').at(-1) ?? '').replace(/^!|!$/g, '')

function nameOf(opening: Node): string {
  const name = opening.name as Node
  if (name.type === 'JSXIdentifier') return name.name as string
  if (name.type === 'JSXMemberExpression') {
    const parts: string[] = []
    let current: Node = name
    while (current.type === 'JSXMemberExpression') {
      parts.unshift((current.property as Node).name as string)
      current = current.object as Node
    }
    parts.unshift(current.name as string)
    return parts.join('.')
  }
  return `${(name.namespace as Node).name as string}:${(name.name as Node).name as string}`
}

function attribute(opening: Node, name: string): Node | undefined {
  return (opening.attributes as Node[]).find(
    (a) => a.type === 'JSXAttribute' && (a.name as Node).name === name,
  )
}
const hasSpread = (opening: Node) =>
  (opening.attributes as Node[]).some((a) => a.type === 'JSXSpreadAttribute')

/** "default" when the attribute is absent, the literal when static, undefined when dynamic. */
function staticValue(opening: Node, name: string, absent: string): string | undefined {
  const attr = attribute(opening, name)
  if (!attr) return absent
  return literalOf(attr.value as Node | null)
}

/** The static classes of className (string, template or cn() parts). */
function classesOf(opening: Node): { classes: string[]; node: Node } | undefined {
  const attr = attribute(opening, 'className') ?? attribute(opening, 'class')
  if (!attr?.value) return undefined
  const classes = strings(attr.value as Node).flatMap((s) => s.value.split(/\s+/).filter(Boolean))
  return { classes, node: attr }
}

/** What an element shows: its static text, whether some of it is dynamic, and whether it has an icon. */
function contents(node: Node, isIcon: (opening: Node) => boolean) {
  let text = ''
  let dynamic = false
  let icon = false
  const visit = (n: Node) => {
    for (const child of (n.children as Node[] | undefined) ?? []) {
      if (child.type === 'JSXText') text += child.value as string
      else if (child.type === 'JSXElement') {
        if (isIcon(child.openingElement as Node)) icon = true
        else visit(child)
      } else if (child.type === 'JSXFragment') visit(child)
      else if (child.type === 'JSXExpressionContainer') {
        const e = child.expression as Node
        if (e.type === 'JSXEmptyExpression') continue
        if (e.type === 'StringLiteral') text += e.value as string
        else if (e.type === 'TemplateLiteral' && (e.expressions as Node[]).length === 0)
          text += ((e.quasis as Node[])[0]?.value as { cooked?: string }).cooked ?? ''
        else dynamic = true
      }
    }
  }
  visit(node)
  return { text: text.replace(/\s+/g, ' ').trim(), dynamic, icon }
}

/** Source text of an expression, to compare id={x} with htmlFor={x}. */
function keyOf(code: string, attr: Node | undefined): string | undefined {
  const value = attr?.value as Node | null | undefined
  if (!value) return undefined
  const literal = literalOf(value)
  if (literal !== undefined) return `"${literal}"`
  if (value.type === 'JSXExpressionContainer') {
    const e = value.expression as Node
    if (typeof e.start === 'number' && typeof e.end === 'number') return code.slice(e.start, e.end)
  }
  return undefined
}

/** Fixed sizes only (size-2, h-10 w-10, size-[12px]); full, fit, auto and screen follow the content or the page. */
const FIXED_SIZE = /^(?:px|\d+(?:\.\d+)?|\[\d+(?:\.\d+)?(?:px|rem)\])$/
/** The side of a square box, in px, or undefined when the box is not a fixed square. */
function squareSide(classes: string[]): number | undefined {
  const px = (v: string) =>
    v === 'px'
      ? 1
      : v.startsWith('[')
        ? Number.parseFloat(v.slice(1)) * (v.endsWith('rem]') ? 16 : 1)
        : Number(v) * 4
  const sizes = (prefix: string) =>
    classes
      .map((c) => new RegExp(`^${prefix}-(.+)$`).exec(bare(c))?.[1])
      .filter((v): v is string => v !== undefined && FIXED_SIZE.test(v))
  const size = sizes('size')[0]
  if (size) return px(size)
  const w = new Set(sizes('w'))
  const h = sizes('h').find((x) => w.has(x))
  return h ? px(h) : undefined
}
const isSquare = (classes: string[]) => squareSide(classes) !== undefined
/** The dot next to "Sample data": a fixed square up to 16px (size-4). */
const isDot = (classes: string[]) => (squareSide(classes) ?? Infinity) <= 16
/** A field wrapper of the file (FormField, Field, FormItem) that draws the label from its prop. */
const FIELD_WRAPPER = /(?:Field|FormItem|FormGroup|FormControl)$/

/** The attribute names something: a non-empty static value, or a dynamic one. */
function names(opening: Node, name: string): boolean {
  const attr = attribute(opening, name)
  if (!attr?.value) return false
  const literal = literalOf(attr.value as Node)
  return literal === undefined || literal.trim() !== ''
}

/** Identifiers in an attribute's expression, to tie a Button's onClick to a Dialog's open state. */
function identifiers(code: string, attr: Node | undefined): string[] {
  const value = attr?.value as Node | null | undefined
  if (!value || typeof value.start !== 'number' || typeof value.end !== 'number') return []
  return code.slice(value.start, value.end).match(/[A-Za-z_$][\w$]*/g) ?? []
}

export function checkUsageRules(program: Node, ctx: UsageContext) {
  const elements: Element[] = []
  const stack: Node[] = []
  const visit = (node: Node) => {
    if (node.type === 'JSXElement') {
      const opening = node.openingElement as Node
      elements.push({
        node,
        opening,
        name: nameOf(opening),
        atlas: ctx.atlasName(opening),
        ancestors: [...stack],
      })
    }
    stack.push(node)
    for (const child of children(node)) visit(child)
    stack.pop()
  }
  visit(program)

  const elementAncestors = (e: Element) =>
    e.ancestors.filter((a) => a.type === 'JSXElement').map((a) => elements.find((x) => x.node === a)!)
  const inside = (e: Element, test: (a: Element) => boolean) => elementAncestors(e).some(test)
  const isButton = (e: Element) => e.atlas === 'Button' || e.name === 'button'

  // one-primary-action: default Buttons next to each other, under the same parent.
  const groups = new Map<Node, Element[]>()
  for (const e of elements) {
    if (e.atlas !== 'Button' || staticValue(e.opening, 'variant', 'default') !== 'default') continue
    const parent = sideBySideParent(e, elements)
    if (parent) groups.set(parent, [...(groups.get(parent) ?? []), e])
  }
  for (const buttons of groups.values()) {
    if (buttons.length < 2) continue
    const label = (b: Element) => {
      const { text } = contents(b.node, ctx.isIcon)
      return text ? `"${text}"` : 'an icon button'
    }
    for (const b of buttons.slice(1))
      ctx.report(
        b.opening,
        'one-primary-action',
        `${buttons.length} default (primary) buttons side by side: ${buttons.map(label).join(', ')}. A view has one primary action.`,
        `Keep the main action as the default Button; make this one variant="outline", "secondary" or "ghost".`,
      )
  }

  // status-color-icon-text: a status needs words (Badge) and an icon too (Alert).
  for (const e of elements) {
    if (e.atlas !== 'Badge' && e.atlas !== 'Alert') continue
    const variant = staticValue(e.opening, 'variant', 'default')
    if (!variant || !STATUS_VARIANTS.has(variant)) continue
    const shown = contents(e.node, ctx.isIcon)
    if (shown.dynamic) continue
    const words = /[\p{L}\p{N}]/u.test(shown.text)
    if (e.atlas === 'Badge' && !words)
      ctx.report(
        e.opening,
        'status-color-icon-text',
        `This ${variant} Badge has no text: the status shows by color only.`,
        `Say the status in words: <Badge variant="${variant}">Paid</Badge>.`,
      )
    if (e.atlas === 'Alert' && (!words || !shown.icon)) {
      const missing = [!shown.icon && 'an icon', !words && 'text'].filter(Boolean).join(' and ')
      ctx.report(
        e.opening,
        'status-color-icon-text',
        `This ${variant} Alert has no ${missing}: a status is color, icon shape and words together.`,
        `Start with the status icon (TriangleAlert, CircleCheck, OctagonX, Info from lucide-react), then an AlertTitle that says what happened.`,
      )
    }
  }

  // visible-labels: every field has a label a person can see, tied to it.
  const labelKeys = new Set<string>()
  const isLabel = (e: Element) => e.name === 'label' || (/Label$/.test(e.name) && e.name !== 'SelectLabel')
  for (const e of elements) {
    if (!isLabel(e)) continue
    const key = keyOf(ctx.code, attribute(e.opening, 'htmlFor') ?? attribute(e.opening, 'for'))
    if (key) labelKeys.add(key)
  }
  for (const e of elements) {
    const field = e.atlas === 'Input' || e.atlas === 'Textarea' || e.atlas === 'SelectTrigger'
    if (!field || hasSpread(e.opening)) continue
    if (staticValue(e.opening, 'type', 'text') === 'hidden') continue
    // aria-label names a field in a table row or a filter bar, as the manifest's Select example does.
    // An empty aria-label names nothing.
    if (names(e.opening, 'aria-labelledby') || names(e.opening, 'aria-label')) continue
    if (inside(e, isLabel)) continue
    // A field wrapper of the file (<FormField label="Name">) draws the label itself.
    if (inside(e, (a) => !a.atlas && FIELD_WRAPPER.test(a.name) && names(a.opening, 'label'))) continue
    const id = keyOf(ctx.code, attribute(e.opening, 'id'))
    if (id && labelKeys.has(id)) continue
    const fieldName = e.atlas === 'SelectTrigger' ? 'This Select' : `This ${e.atlas}`
    const how = attribute(e.opening, 'placeholder')
      ? 'a placeholder is only an example and disappears as the person types'
      : 'nothing names it'
    ctx.report(
      e.opening,
      'visible-labels',
      `${fieldName} has no visible label tied to it: ${how}.`,
      `Put <label htmlFor="${id ? id.replace(/^"|"$/g, '') : 'order-search'}">…</label> above it${id ? '' : ` and give the ${e.atlas} the same id`}. Atlas has no Label component; the native label is the one.`,
    )
  }

  // confirm-destructive: a destructive action is confirmed in a Dialog.
  const inDialog = (e: Element) =>
    inside(e, (a) => a.atlas === 'Dialog' || a.atlas === 'DialogContent' || /^AlertDialog/.test(a.name))
  const destructive = elements.filter(
    (e) => e.atlas === 'Button' && staticValue(e.opening, 'variant', 'default') === 'destructive',
  )
  // A Button may open a confirm Dialog the file controls: onClick={() => setPending(order)} with
  // <Dialog open={pending !== null}>. Its onClick has to touch that Dialog's state.
  const dialogState = new Set<string>()
  if (destructive.some(inDialog))
    for (const e of elements) {
      if (e.atlas !== 'Dialog' && !/^AlertDialog$/.test(e.name)) continue
      for (const prop of ['open', 'onOpenChange'])
        for (const id of identifiers(ctx.code, attribute(e.opening, prop)))
          dialogState.add(id).add(`set${id.charAt(0).toUpperCase()}${id.slice(1)}`)
    }
  for (const e of destructive) {
    if (inDialog(e)) continue
    if (identifiers(ctx.code, attribute(e.opening, 'onClick')).some((id) => dialogState.has(id))) continue
    ctx.report(
      e.opening,
      'confirm-destructive',
      `A destructive Button outside a Dialog acts on one click.`,
      `Open a Dialog that says what will be lost and repeats the action on its destructive Button: <DialogTrigger asChild><Button variant="destructive">…</Button></DialogTrigger>. get_component("Dialog") has the example.`,
    )
  }

  // Classes: borders-not-shadows, no-pills, amber-means-example.
  for (const e of elements) {
    const found = classesOf(e.opening)
    const overlay = e.atlas ? OVERLAY_CONTENT.has(e.atlas) : OVERLAY_CONTENT.has(e.name)
    if (found) {
      const classes = found.classes.map(bare)
      const shadow = found.classes.find((c) => SHADOW.test(bare(c)))
      const control =
        (e.atlas && CONTROLS.has(e.atlas)) || NATIVE_CONTROLS.has(e.name) || e.atlas === 'Checkbox'
      // Controls carry Atlas' own shadow-xs (Input, Button, Select); a Badge has none.
      const ownShadow = control && e.atlas !== 'Badge' && shadow !== undefined && bare(shadow) === 'shadow-xs'
      if (shadow && !overlay && !ownShadow)
        ctx.report(
          found.node,
          'borders-not-shadows',
          `The class ${shadow} adds a shadow to ${e.atlas ?? `a <${e.name}>`}. Atlas separates surfaces with borders.`,
          'Use border border-border; only overlays (Dialog, Sheet, popovers, toasts) have a shadow, and theirs is built in.',
        )

      const pill = found.classes.find((c) => bare(c) === 'rounded-full')
      if (pill && !isSquare(found.classes) && staticValue(e.opening, 'size', 'default') !== 'icon') {
        if (control || classes.some((c) => PADDING_X.test(c)))
          ctx.report(
            found.node,
            'no-pills',
            `rounded-full turns ${e.atlas ?? `this <${e.name}>`} into a pill.`,
            'Keep the component radius (rounded-md on controls and badges, rounded-xl on cards). rounded-full is for avatars, dots and icon buttons.',
          )
      }

      const warning = found.classes.find((c) => WARNING_SURFACE.test(bare(c)))
      const statusOwner = (a: Element) => a.atlas === 'Badge' || a.atlas === 'Alert'
      // A small square dot next to "Sample data" is the example marker itself.
      const marker = isDot(found.classes)
      if (warning && !marker && !statusOwner(e) && !ctx.isIcon(e.opening) && !inside(e, statusOwner))
        ctx.report(
          found.node,
          'amber-means-example',
          `The class ${warning} paints ${e.atlas ?? `a <${e.name}>`} with the warning color. In Atlas amber means a warning or example data, never decoration.`,
          'Use a neutral surface (bg-muted, border-border). For a real warning use <Alert variant="warning"> or <Badge variant="warning">.',
        )
    }

    if (e.atlas === 'Badge') {
      const variant = staticValue(e.opening, 'variant', 'default')
      const { text, dynamic } = contents(e.node, ctx.isIcon)
      if (variant && variant !== 'warning' && !dynamic && EXAMPLE_WORDS.test(text))
        ctx.report(
          e.opening,
          'amber-means-example',
          `"${text}" marks example data, and example data is amber in Atlas.`,
          'variant="warning"',
        )
    }

    // labels-say-what-happens: a button says what it does.
    if (isButton(e)) {
      const { text, dynamic } = contents(e.node, ctx.isIcon)
      const plain = text.toLowerCase().replace(/[.!…]+$/, '')
      if (!dynamic && VAGUE_LABELS.has(plain))
        ctx.report(
          e.opening,
          'labels-say-what-happens',
          `The button says "${text}", which doesn't say what happens.`,
          'Use a verb and an object: "Save order", "Refund $84.00", "Delete address".',
        )
    }
  }

  // borders-not-shadows in style={{ boxShadow }}.
  for (const e of elements) {
    const style = attribute(e.opening, 'style')
    if (!style?.value || (style.value as Node).type !== 'JSXExpressionContainer') continue
    const overlay = e.atlas ? OVERLAY_CONTENT.has(e.atlas) : false
    if (overlay) continue
    walk(style.value as Node, (p) => {
      if (p.type !== 'ObjectProperty' || !isNode(p.key)) return
      const key = (p.key.name as string | undefined) ?? (p.key.value as string | undefined)
      if (key !== 'boxShadow') return
      const value = literalOf({ type: 'JSXExpressionContainer', expression: p.value } as Node)
      if (value === undefined || value.trim() === 'none') return
      ctx.report(
        p,
        'borders-not-shadows',
        `style.boxShadow adds a shadow to ${e.atlas ?? `a <${e.name}>`}. Atlas separates surfaces with borders.`,
        'Use border border-border; only overlays (Dialog, Sheet, popovers, toasts) have a shadow, and theirs is built in.',
      )
    })
  }
}

/**
 * The element two buttons must share to be "side by side". Wrappers with asChild (DialogTrigger,
 * TooltipTrigger) are see-through. A button under a condition, a .map callback or any other
 * expression has no static neighbors, so it gets none.
 */
function sideBySideParent(e: Element, elements: Element[]): Node | undefined {
  for (let i = e.ancestors.length - 1; i >= 0; i--) {
    const a = e.ancestors[i] as Node
    if (a.type === 'JSXFragment') return a
    if (a.type === 'JSXElement') {
      const opening = a.openingElement as Node
      if (attribute(opening, 'asChild') && elements.some((x) => x.node === a)) continue
      return a
    }
    if (a.type === 'JSXExpressionContainer') continue
    return undefined
  }
  return undefined
}
