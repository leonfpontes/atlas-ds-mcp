import { CircleCheck, OctagonX } from 'lucide-react'

import { CodeBlock } from '../blocks/CodeBlock'
import { validate } from '../blocks/data'
import { DocPage, Section } from '../blocks/DocPage'
import { nav } from '../blocks/pages'
import { NOT_CHECKED, RULES, ruleScreen } from './validate-rules'

// The canonical example: the same four lines as the site, the README cover and the social preview.
export const BAD_SCREEN = `import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Table } from "atlas/src/internal"

export function Orders({ orders }) {
  return (
    <div style={{ background: "#7c3aed" }}>
      <DataGrid rows={orders} />
      <Badge variant="green">Paid</Badge>
    </div>
  )
}
`

export function ValidateRulesPage() {
  const result = validate(BAD_SCREEN)
  const short = `[${result.issues.map((i) => `{ "line": ${i.line}, "rule": "${i.rule}" }`).join(',\n ')}]`
  return (
    <DocPage
      crumb={['MCP', 'validate_screen rules']}
      eyebrow="MCP"
      title="validate_screen rules"
      lead="The 12 rules the server checks in a JSX or TSX file: four about the code and eight usage rules of the manifest. Each finding has a line, a rule id and a fix the agent can apply."
      file="stories/mcp/ValidateRulesPage.tsx"
      {...nav('validate_screen rules')}
      toc={[
        { id: 'output', label: 'What the agent gets back' },
        ...RULES.map(([id, title]) => ({ id, label: title })),
        { id: 'not-checked', label: 'Not checked' },
        { id: 'fix', label: 'validate --fix' },
      ]}
    >
      <Section id="output" title="What the agent gets back">
        <p className="mb-3.5 text-muted-foreground">
          The result of <code>validate_screen</code> on the orders screen below, computed by the server's own
          code when this page loads.
        </p>
        <div className="grid gap-2">
          <CodeBlock lang="json" title="validate_screen · issues" code={short} />
          <CodeBlock title="Orders.tsx" code={BAD_SCREEN.trimEnd()} />
        </div>
      </Section>
      {RULES.map(([id, title, text, bad, good]) => {
        const issue = (
          RULES.indexOf(RULES.find((r) => r[0] === id)!) < 4 ? result : validate(ruleScreen(bad))
        ).issues.find((i) => i.rule === id)
        return (
          <section key={id} id={id} className="scroll-mt-6 border-t pt-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-xl font-semibold">{title}</h2>
              <code className="text-[13px] text-muted-foreground">{id}</code>
            </div>
            <p className="mt-1.5 mb-3.5 text-muted-foreground">{text}</p>
            <div className="grid grid-cols-2 gap-3 max-[900px]:grid-cols-1">
              <CodeBlock
                copy={false}
                header={
                  <span className="inline-flex items-center gap-1.5 font-sans font-medium text-code-del">
                    <OctagonX className="size-3.5" aria-hidden />
                    Flagged
                  </span>
                }
                code={bad}
              />
              <CodeBlock
                copy={false}
                header={
                  <span className="inline-flex items-center gap-1.5 font-sans font-medium text-code-add">
                    <CircleCheck className="size-3.5" aria-hidden />
                    Fix
                  </span>
                }
                code={good}
              />
            </div>
            {issue && (
              <p className="mt-3 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Server message:</span> {issue.message}
              </p>
            )}
          </section>
        )
      })}
      <Section id="not-checked" title="Not checked">
        <p className="mb-3.5 text-muted-foreground">
          Two of the 12 usage rules need judgment, so the server leaves them to the agent and to review.{' '}
          <code>search_usage</code> still returns them.
        </p>
        <ul className="m-0 grid gap-1.5 pl-[18px] text-muted-foreground">
          {NOT_CHECKED.map(([id, why]) => (
            <li key={id}>
              <code className="text-foreground">{id}</code>: {why}
            </li>
          ))}
        </ul>
      </Section>
      <Section id="fix" title="validate --fix">
        <p className="mb-3.5 text-muted-foreground">
          The command line fixes only what has one answer: a hex equal to the value of one token, and an
          internal Atlas import, which gets its public line. Everything else stays a suggestion for the agent.
          The Claude Code hook only reports; it never changes the file.
        </p>
        <CodeBlock
          lang="sh"
          title="Terminal"
          code="npx -y @leonfpontes/design-system-mcp validate --fix src/app/orders/page.tsx"
        />
      </Section>
    </DocPage>
  )
}
