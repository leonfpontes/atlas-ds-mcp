// The rules the validate_screen page shows: data only, so a test can check every snippet
// against the server (src/validate-rules-page.test.ts).

export const RULES = [
  [
    'hard-coded-color',
    'Hard-coded color',
    'A hex, rgb or named color instead of a token.',
    '<div style={{ background: "#7c3aed" }}>',
    '<Card>  // or className="bg-primary"',
  ],
  [
    'unknown-component',
    'Unknown component',
    "A component Atlas doesn't have.",
    '<DataGrid rows={orders} />',
    '<Table>…</Table>',
  ],
  [
    'invalid-prop',
    'Wrong prop or variant',
    "A prop or variant the component doesn't accept.",
    '<Badge variant="green">Paid</Badge>',
    '<Badge variant="success">Paid</Badge>',
  ],
  [
    'internal-import',
    'Internal import',
    'An import from Atlas internals instead of the public path.',
    'import { Table } from "atlas/src/internal"',
    'import { Table } from "@/components/ui/table"',
  ],
  [
    'one-primary-action',
    'One primary action',
    'Two default (primary) buttons side by side.',
    '<Button variant="outline">Cancel</Button>\n<Button>Save order</Button>\n<Button>Send invoice</Button>',
    '<Button variant="outline">Cancel</Button>\n<Button variant="secondary">Send invoice</Button>\n<Button>Save order</Button>',
  ],
  [
    'status-color-icon-text',
    'Status in words and shape',
    'A status Badge with no text, or a status Alert without its icon or its words.',
    '<Alert variant="destructive">\n  <AlertTitle>Payment failed</AlertTitle>\n</Alert>',
    '<Alert variant="destructive">\n  <OctagonX />\n  <AlertTitle>Payment failed</AlertTitle>\n</Alert>',
  ],
  [
    'visible-labels',
    'Visible labels',
    'An Input, Textarea or Select with only a placeholder, or with nothing that names it.',
    '<Input placeholder="Search orders" />',
    '<label htmlFor="order-search">Search orders</label>\n<Input id="order-search" />',
  ],
  [
    'confirm-destructive',
    'Confirm destructive actions',
    'A destructive Button that acts on one click, outside a Dialog.',
    '<Button variant="destructive" onClick={remove}>\n  Delete address\n</Button>',
    '<Dialog>\n  <DialogTrigger asChild>\n    <Button variant="destructive">Delete address</Button>\n  </DialogTrigger>\n  <DialogContent>…</DialogContent>\n</Dialog>',
  ],
  [
    'borders-not-shadows',
    'Borders, not shadows',
    'A shadow on a surface (shadow-*, drop-shadow-*, boxShadow). Overlays and controls keep their own.',
    '<Card className="shadow-md">…</Card>',
    '<Card>…</Card>  // border border-border',
  ],
  [
    'no-pills',
    'No pills',
    'rounded-full on a control or a badge, or on any element with horizontal padding.',
    '<Badge className="rounded-full">New</Badge>',
    '<Badge>New</Badge>  // rounded-md',
  ],
  [
    'amber-means-example',
    'Amber means example or warning',
    'Example data not marked in amber, or the warning color used as decoration.',
    '<Badge variant="secondary">Example data</Badge>',
    '<Badge variant="warning">Example data</Badge>',
  ],
  [
    'labels-say-what-happens',
    'Labels say what happens',
    'A button whose whole text is OK, Okay, Submit, Yes, No, Click here, Click or Here.',
    '<Button>Submit</Button>',
    '<Button>Save order</Button>',
  ],
] as const

/** The manifest rules validate_screen does not check, and why. */
export const NOT_CHECKED = [
  [
    'tables-for-data',
    'Whether a list of divs or cards holds tabular data is a judgment about the content, not the code.',
  ],
  [
    'toast-confirms-alert-explains',
    'Whether a message needs action, and should stay as an Alert, depends on what it says.',
  ],
] as const

const SNIPPET_IMPORTS = `import { Alert, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { OctagonX } from "lucide-react"`

/** A whole file around a rule's snippet, as the agent would send it. */
export const ruleScreen = (snippet: string) =>
  `${SNIPPET_IMPORTS}\n\nexport function Screen({ remove }) {\n  return (\n    <>\n${snippet}\n    </>\n  )\n}\n`
