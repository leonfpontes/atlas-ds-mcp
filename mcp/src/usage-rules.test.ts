import { themeColors } from '@leonfpontes/atlas-tokens'
import { describe, expect, it } from 'vitest'

import { data } from './test/fixtures.js'
import { UNCHECKED_RULE_IDS, USAGE_RULE_IDS } from './usage-rules.js'
import { validateScreen } from './validate.js'

const colors = themeColors(data.tokens)
const IMPORTS = `import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Dialog, DialogTrigger, DialogContent, DialogFooter, DialogClose, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { CircleCheck, TriangleAlert, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"`

/** A screen with the given JSX body; the file's own helpers can go in `extra`. */
const screen = (body: string, extra = '') =>
  `${IMPORTS}\n${extra}\nexport function Screen({ items, open, setOpen, value }) {\n  return (\n    <div>\n${body}\n    </div>\n  )\n}\n`
const found = (body: string, extra = '') =>
  validateScreen(screen(body, extra), data.manifest, colors).issues.map((i) => `${i.line}:${i.rule}`)
const rulesOf = (body: string, extra = '') => found(body, extra).map((x) => x.split(':')[1])
const only = (rule: string, body: string, extra = '') => rulesOf(body, extra).filter((r) => r === rule)
const messages = (body: string) =>
  validateScreen(screen(body), data.manifest, colors).issues.map((i) => i.message)

describe('the usage rules', () => {
  it('check 10 of the 12 manifest rules: 2 before 0.5.0 (as other ids), 8 under their own id', () => {
    const manifest = data.manifest.rules.map((r) => r.id)
    expect(manifest).toHaveLength(12)
    expect([...USAGE_RULE_IDS, ...UNCHECKED_RULE_IDS, 'color-tokens-only', 'public-imports'].sort()).toEqual(
      [...manifest].sort(),
    )
  })

  it('stay silent on a screen that follows them all', () => {
    expect(
      found(`
      <Card className="border border-border">
        <CardContent>
          <label htmlFor="note">Note for the customer</label>
          <Textarea id="note" />
          <Alert variant="warning"><TriangleAlert /><AlertTitle>Stock is low</AlertTitle></Alert>
          <Badge variant="success"><CircleCheck /> Paid</Badge>
          <Badge variant="warning">Example data</Badge>
        </CardContent>
        <CardFooter>
          <Button variant="outline">Cancel</Button>
          <Button>Save order</Button>
          <Dialog>
            <DialogTrigger asChild><Button variant="destructive">Delete order</Button></DialogTrigger>
            <DialogContent className="shadow-lg">
              <DialogTitle>Delete order #1042?</DialogTitle>
              <DialogFooter>
                <DialogClose asChild><Button variant="outline">Keep order</Button></DialogClose>
                <Button variant="destructive">Delete order</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardFooter>
      </Card>`),
    ).toEqual([])
  })
})

describe('one-primary-action', () => {
  it('flags the second default Button next to the first, with both labels', () => {
    const body = `      <footer>\n        <Button>Save</Button>\n        <span />\n        <Button variant="default">Publish</Button>\n      </footer>`
    expect(only('one-primary-action', body)).toHaveLength(1)
    expect(messages(body)).toContain(
      '2 default (primary) buttons side by side: "Save", "Publish". A view has one primary action.',
    )
  })

  it('sees through asChild wrappers', () => {
    expect(
      only(
        'one-primary-action',
        `<footer><Button>Save</Button><DialogClose asChild><Button>Close</Button></DialogClose></footer>`,
      ),
    ).toHaveLength(1)
  })

  it.each([
    [
      'one default and one outline',
      `<footer><Button>Save</Button><Button variant="outline">Cancel</Button></footer>`,
    ],
    [
      'different parents (a Dialog)',
      `<Button>Save</Button><Dialog><DialogContent><Button>Confirm</Button></DialogContent></Dialog>`,
    ],
    ['branches of a condition', `<footer>{open ? <Button>Save</Button> : <Button>Edit</Button>}</footer>`],
    [
      'a .map callback',
      `<footer>{items.map((i) => <Button key={i}>Open</Button>)}<Button>New</Button></footer>`,
    ],
    ['a dynamic variant', `<footer><Button>Save</Button><Button variant={value}>Edit</Button></footer>`],
  ])('passes %s', (_, body) => {
    expect(only('one-primary-action', body)).toEqual([])
  })
})

describe('status-color-icon-text', () => {
  it.each([
    ['a status Badge with no text', `<Badge variant="success" />`],
    ['a status Badge with only an icon', `<Badge variant="destructive"><Trash2 /></Badge>`],
    ['an Alert with no icon', `<Alert variant="destructive"><AlertTitle>Payment failed</AlertTitle></Alert>`],
    ['an Alert with an icon and no text', `<Alert variant="info"><CircleCheck /></Alert>`],
  ])('flags %s', (_, body) => {
    expect(only('status-color-icon-text', body)).toHaveLength(1)
  })

  it.each([
    ['a Badge with words (the Atlas example)', `<Badge variant="success">Paid</Badge>`],
    ['a Badge with dynamic text', `<Badge variant="warning">{value}</Badge>`],
    ['a neutral Badge', `<Badge variant="secondary" />`],
    [
      'an Alert with icon and description',
      `<Alert variant="success"><CircleCheck /><AlertDescription>Saved</AlertDescription></Alert>`,
    ],
    [
      'an Alert with an inline svg',
      `<Alert variant="warning"><svg /><AlertTitle>Low stock</AlertTitle></Alert>`,
    ],
    ['a default Alert', `<Alert><AlertTitle>Tip</AlertTitle></Alert>`],
    ['an Alert with dynamic children', `<Alert variant="destructive">{value}</Alert>`],
  ])('passes %s', (_, body) => {
    expect(only('status-color-icon-text', body)).toEqual([])
  })
})

describe('visible-labels', () => {
  it.each([
    ['an Input with only a placeholder', `<Input placeholder="Search orders" />`],
    ['a Textarea with nothing', `<Textarea />`],
    ['a SelectTrigger with nothing', `<Select><SelectTrigger><SelectValue /></SelectTrigger></Select>`],
    ['an id no label points to', `<label htmlFor="name">Name</label><Input id="email" />`],
    ['an empty aria-label', `<Input aria-label="" type="search" />`],
    ['a blank aria-label', `<Input aria-label=" " />`],
    ['a field wrapper with an empty label', `<Field label=""><Input id="q" /></Field>`],
    ['a wrapper that is not a field', `<Section label="Filters"><Input id="q" /></Section>`],
  ])('flags %s', (_, body) => {
    expect(only('visible-labels', body)).toHaveLength(1)
  })

  it('says why, and points to the native label (Atlas has no Label)', () => {
    const [message] = messages(`<Input placeholder="Search orders" />`)
    expect(message).toBe(
      'This Input has no visible label tied to it: a placeholder is only an example and disappears as the person types.',
    )
    const fix = validateScreen(screen(`<Input placeholder="Search" />`), data.manifest, colors).issues[0]?.fix
    expect(fix).toContain('<label htmlFor="order-search">')
    expect(fix).toContain('Atlas has no Label component')
  })

  it.each([
    ['a native label with htmlFor = id', `<label htmlFor="q">Search</label><Input id="q" />`],
    [
      'the same expression in id and htmlFor',
      `<label htmlFor={\`\${value}-q\`}>Search</label><Input id={\`\${value}-q\`} />`,
    ],
    ['a field inside its label', `<label>Note <Textarea /></label>`],
    [
      'aria-label (a field in a table row or a filter bar)',
      `<Select><SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger></Select>`,
    ],
    ['aria-labelledby', `<h2 id="t">Search</h2><Input aria-labelledby="t" />`],
    ['a wrapper of the file that draws the label', `<Field id="n" label="Name"><Input id="n" /></Field>`],
    ['a spread (unknown props)', `<Input {...value} />`],
    ['a hidden input', `<Input type="hidden" value="1" />`],
  ])('passes %s', (_, body) => {
    expect(
      only(
        'visible-labels',
        body,
        'function Field({ id, label, children }) { return <div><label htmlFor={id}>{label}</label>{children}</div> }',
      ),
    ).toEqual([])
  })
})

describe('Label, which Atlas does not have', () => {
  it('points to the native label, not to another component', () => {
    const code = `import { Label } from "@/components/ui/label"\n${screen('<Label htmlFor="q">Search</Label><Input id="q" />')}`
    const issues = validateScreen(code, data.manifest, colors).issues
    expect(issues.map((i) => i.rule)).toEqual(['unknown-component'])
    expect(issues[0]?.fix).toBe(
      'Atlas has no Label component: use the native <label htmlFor="field-id"> with the same id on the field.',
    )
  })
})

describe('confirm-destructive', () => {
  it('flags a destructive Button that acts on one click', () => {
    expect(
      only('confirm-destructive', `<Button variant="destructive" onClick={setOpen}>Delete</Button>`),
    ).toHaveLength(1)
  })

  it('flags it even when the file has a Dialog, if that Dialog confirms nothing destructive', () => {
    expect(
      only(
        'confirm-destructive',
        `<Button variant="destructive" onClick={setOpen}>Delete</Button><Dialog><DialogContent><Button>OK then</Button></DialogContent></Dialog>`,
      ),
    ).toHaveLength(1)
  })

  it('flags a second destructive Button whose onClick does not open the confirm Dialog', () => {
    expect(
      only(
        'confirm-destructive',
        `<Button variant="destructive" onClick={() => setOpen(true)}>Delete order</Button><Dialog open={open}><DialogContent><Button variant="destructive">Delete order</Button></DialogContent></Dialog><Button variant="destructive" onClick={deleteAll}>Delete all customers</Button>`,
      ),
    ).toHaveLength(1)
  })

  it.each([
    [
      'the Dialog trigger',
      `<Dialog><DialogTrigger asChild><Button variant="destructive">Delete</Button></DialogTrigger><DialogContent><DialogTitle>Delete?</DialogTitle></DialogContent></Dialog>`,
    ],
    [
      'the button inside the Dialog',
      `<Dialog><DialogContent><Button variant="destructive">Delete address</Button></DialogContent></Dialog>`,
    ],
    [
      'a button that opens the confirm Dialog of the file',
      `<Button variant="destructive" onClick={() => setOpen(true)}>Delete</Button><Dialog open={open}><DialogContent><Button variant="destructive">Delete address</Button></DialogContent></Dialog>`,
    ],
    ['a destructive Badge (not an action)', `<Badge variant="destructive">Failed</Badge>`],
  ])('passes %s', (_, body) => {
    expect(only('confirm-destructive', body)).toEqual([])
  })
})

describe('borders-not-shadows', () => {
  it.each([
    ['shadow-md on a Card', `<Card className="shadow-md">x</Card>`],
    ['shadow on a div, behind a variant', `<div className="rounded-xl border hover:shadow-lg">x</div>`],
    ['a bare shadow in cn()', `<section className={cn('border', open && 'shadow')}>x</section>`],
    ['drop-shadow', `<div className="drop-shadow-md">x</div>`],
    ['an arbitrary shadow', `<div className="shadow-[0_1px_2px_rgba(0,0,0,0.1)]">x</div>`],
    ['style.boxShadow', `<div style={{ boxShadow: '0 1px 2px black' }}>x</div>`],
    ['a large shadow on a control', `<Button className="shadow-2xl">Save order</Button>`],
    ['any shadow on a Badge (it has none)', `<Badge className="shadow-xs">Paid</Badge>`],
  ])('flags %s', (_, body) => {
    expect(only('borders-not-shadows', body)).toHaveLength(1)
  })

  it.each([
    ['shadow-none', `<Card className="shadow-none">x</Card>`],
    ['shadow-overlay (the Atlas overlay shadow)', `<div className="shadow-overlay">x</div>`],
    ['an overlay content', `<Dialog><DialogContent className="shadow-xl">x</DialogContent></Dialog>`],
    [
      'shadow-xs on a control (Atlas controls carry it)',
      `<textarea className="border border-input shadow-xs" />`,
    ],
    ['the word in text', `<p>Shadows are for overlays: shadow-md.</p>`],
    ['style.boxShadow none', `<div style={{ boxShadow: 'none' }}>x</div>`],
  ])('passes %s', (_, body) => {
    expect(only('borders-not-shadows', body)).toEqual([])
  })
})

describe('no-pills', () => {
  it.each([
    ['a pill Button', `<Button className="rounded-full">Save</Button>`],
    ['a pill Badge in cn()', `<Badge className={cn('rounded-full', open && 'px-3')}>New</Badge>`],
    ['a pill Input', `<label htmlFor="q">Search</label><Input id="q" className="rounded-full" />`],
    ['a chip made of a span', `<span className="rounded-full bg-muted px-2.5 py-0.5 text-xs">Fresh</span>`],
    ['a pill sized to its content', `<Badge className="size-fit rounded-full px-3">Paid</Badge>`],
  ])('flags %s', (_, body) => {
    expect(only('no-pills', body)).toHaveLength(1)
  })

  it.each([
    ['an avatar', `<div className="flex size-9 items-center justify-center rounded-full bg-muted">AB</div>`],
    ['a status dot', `<span className="inline-block h-2 w-2 rounded-full bg-success" />`],
    [
      'an icon Button',
      `<Button size="icon" className="rounded-full" aria-label="Delete"><Trash2 /></Button>`,
    ],
    ['rounded-md', `<Button className="rounded-md">Save</Button>`],
    [
      'a round native icon button (square)',
      `<button className="size-9 rounded-full" aria-label="Close"><Trash2 /></button>`,
    ],
  ])('passes %s', (_, body) => {
    expect(only('no-pills', body)).toEqual([])
  })
})

describe('amber-means-example', () => {
  it.each([
    ['example data on a neutral Badge', `<Badge variant="secondary">Example data</Badge>`],
    ['example data on a default Badge', `<Badge>Sample data</Badge>`],
    ['a warning background as decoration', `<div className="rounded-md bg-warning/20 p-4">Featured</div>`],
    ['a warning border on a Card', `<Card className="border-warning">New this week</Card>`],
    ['a full-size amber section', `<section className="size-full bg-warning/20 p-8">Welcome back</section>`],
    ['an amber box sized h-full w-full', `<div className="h-full w-full bg-warning">x</div>`],
    ['a large amber square', `<div className="size-96 bg-warning">x</div>`],
  ])('flags %s', (_, body) => {
    expect(only('amber-means-example', body)).toHaveLength(1)
  })

  it.each([
    ['example data on a warning Badge', `<Badge variant="warning">Example data</Badge>`],
    [
      'a warning Alert',
      `<Alert variant="warning"><TriangleAlert /><AlertTitle>Low stock</AlertTitle></Alert>`,
    ],
    ['a warning icon', `<TriangleAlert className="text-warning" />`],
    ['warning text (a status in words)', `<span className="text-warning">Low stock</span>`],
    ['the example dot next to its words', `<span className="size-2 rounded-full bg-warning" /> Sample data`],
    ['a dot sized h-2 w-2', `<span className="h-2 w-2 rounded-full bg-warning" /> Sample data`],
    [
      'a warning class on a warning Badge',
      `<Badge variant="warning" className="bg-warning/20">Low stock</Badge>`,
    ],
    [
      'inside a warning Alert',
      `<Alert variant="warning"><TriangleAlert /><AlertTitle className="border-b border-warning">Low</AlertTitle></Alert>`,
    ],
  ])('passes %s', (_, body) => {
    expect(only('amber-means-example', body)).toEqual([])
  })
})

describe('labels-say-what-happens', () => {
  it.each(['OK', 'Okay', 'Submit', 'Yes', 'No', 'Click here', 'Click', 'Here', 'Submit.', ' ok '])(
    'flags a button that says "%s"',
    (label) => {
      expect(only('labels-say-what-happens', `<Button variant="outline">${label}</Button>`)).toHaveLength(1)
    },
  )

  it('checks native buttons and text around an icon', () => {
    expect(
      only('labels-say-what-happens', `<button type="submit"><CircleCheck /> Submit</button>`),
    ).toHaveLength(1)
  })

  it.each([
    ['a verb and an object', `<Button>Submit order</Button>`],
    ['dynamic text', `<Button>{value}</Button>`],
    ['an icon button with aria-label', `<Button size="icon" aria-label="Delete"><Trash2 /></Button>`],
    ['"OK" outside a button', `<p>OK</p>`],
  ])('passes %s', (_, body) => {
    expect(only('labels-say-what-happens', body)).toEqual([])
  })
})
