# Atlas 0.5.0 usage rules: what models get wrong, before --fix

Validator: validate_screen at commit d44c8cc of feat/rules-0.5.0 (the 0.5.0 rules; the package version still read 0.4.0), 12 rules (the 4 checks of 0.4.0 and 8 usage rules). Each screen is graded as the model wrote it; `validate --fix` then runs on a copy of each final file.

- 16 rule cases · Haiku 5.5: `claude-haiku-5-5`, 16 cases × 3 runs, prompts 8a519b72, $0.48
- 20 official cases · Haiku 5.5: `claude-haiku-5-5`, 20 cases × 3 runs, prompts 8a519b72, $0.87
- 16 rule cases · Opus 5.5: `claude-opus-5-5`, 16 cases × 1 run, prompts 8a519b72, $4.90
- Total cost: $6.25

| Cases · model                 | Variant                  | Screens | Valid | Issues per screen | New-rule issues per screen | Screens breaking a new rule | Valid after --fix |
| ----------------------------- | ------------------------ | ------- | ----- | ----------------- | -------------------------- | --------------------------- | ----------------- |
| 16 rule cases · Haiku 5.5     | Without Atlas            | 48      | 10.4% | 4.83              | 0.46                       | 37.5%                       | 10.4%             |
| 16 rule cases · Haiku 5.5     | Lookups only             | 48      | 95.8% | 0.08              | 0                          | 0%                          | 95.8%             |
| 16 rule cases · Haiku 5.5     | Full server              | 48      | 100%  | 0                 | 0                          | 0%                          | 100%              |
| 16 rule cases · Haiku 5.5     | Full server: first draft | 48      | 93.8% | 0.08              | 0                          | 0%                          | —                 |
| 20 official cases · Haiku 5.5 | Without Atlas            | 60      | 23.3% | 3.33              | 0.08                       | 6.7%                        | 23.3%             |
| 20 official cases · Haiku 5.5 | Lookups only             | 60      | 95%   | 0.03              | 0.02                       | 1.7%                        | 95%               |
| 20 official cases · Haiku 5.5 | Full server              | 60      | 100%  | 0                 | 0                          | 0%                          | 100%              |
| 20 official cases · Haiku 5.5 | Full server: first draft | 60      | 96.7% | 0.02              | 0                          | 0%                          | —                 |
| 16 rule cases · Opus 5.5      | Without Atlas            | 16      | 0%    | 6.19              | 0.38                       | 31.3%                       | 0%                |
| 16 rule cases · Opus 5.5      | Full server              | 16      | 100%  | 0                 | 0                          | 0%                          | 100%              |
| 16 rule cases · Opus 5.5      | Full server: first draft | 16      | 100%  | 0                 | 0                          | 0%                          | —                 |

## 16 rule cases · Haiku 5.5: issues per rule, before --fix

A cell is the number of issues; "(n fixed)" is what `validate --fix` corrected on a copy of the final file.

| Rule                          | Without Atlas | Lookups only | Full server | Full server: first draft |
| ----------------------------- | ------------- | ------------ | ----------- | ------------------------ |
| hard-coded-color              | 54            | 0            | 0           | 0                        |
| unknown-component             | 122           | 0            | 0           | 0                        |
| invalid-prop                  | 34            | 4            | 0           | 4                        |
| internal-import               | 0             | 0            | 0           | 0                        |
| one-primary-action (new)      | 0             | 0            | 0           | 0                        |
| status-color-icon-text (new)  | 0             | 0            | 0           | 0                        |
| visible-labels (new)          | 0             | 0            | 0           | 0                        |
| confirm-destructive (new)     | 0             | 0            | 0           | 0                        |
| borders-not-shadows (new)     | 10            | 0            | 0           | 0                        |
| no-pills (new)                | 9             | 0            | 0           | 0                        |
| amber-means-example (new)     | 3             | 0            | 0           | 0                        |
| labels-say-what-happens (new) | 0             | 0            | 0           | 0                        |

## 20 official cases · Haiku 5.5: issues per rule, before --fix

A cell is the number of issues; "(n fixed)" is what `validate --fix` corrected on a copy of the final file.

| Rule                          | Without Atlas | Lookups only | Full server | Full server: first draft |
| ----------------------------- | ------------- | ------------ | ----------- | ------------------------ |
| hard-coded-color              | 78            | 0            | 0           | 0                        |
| unknown-component             | 96            | 0            | 0           | 0                        |
| invalid-prop                  | 21            | 1            | 0           | 1                        |
| internal-import               | 0             | 0            | 0           | 0                        |
| one-primary-action (new)      | 0             | 0            | 0           | 0                        |
| status-color-icon-text (new)  | 0             | 0            | 0           | 0                        |
| visible-labels (new)          | 0             | 0            | 0           | 0                        |
| confirm-destructive (new)     | 2             | 0            | 0           | 0                        |
| borders-not-shadows (new)     | 1             | 0            | 0           | 0                        |
| no-pills (new)                | 2             | 0            | 0           | 0                        |
| amber-means-example (new)     | 0             | 1            | 0           | 0                        |
| labels-say-what-happens (new) | 0             | 0            | 0           | 0                        |

## 16 rule cases · Opus 5.5: issues per rule, before --fix

A cell is the number of issues; "(n fixed)" is what `validate --fix` corrected on a copy of the final file.

| Rule                          | Without Atlas | Full server | Full server: first draft |
| ----------------------------- | ------------- | ----------- | ------------------------ |
| hard-coded-color              | 3             | 0           | 0                        |
| unknown-component             | 74            | 0           | 0                        |
| invalid-prop                  | 16            | 0           | 0                        |
| internal-import               | 0             | 0           | 0                        |
| one-primary-action (new)      | 0             | 0           | 0                        |
| status-color-icon-text (new)  | 0             | 0           | 0                        |
| visible-labels (new)          | 0             | 0           | 0                        |
| confirm-destructive (new)     | 0             | 0           | 0                        |
| borders-not-shadows (new)     | 2             | 0           | 0                        |
| no-pills (new)                | 2             | 0           | 0                        |
| amber-means-example (new)     | 2             | 0           | 0                        |
| labels-say-what-happens (new) | 0             | 0           | 0                        |

## Limits

- The 16 rule cases are written so that the usual way of building the screen breaks one rule, without asking for it. Their rates show what the rules catch, not how often real screens break them; the 20 official cases are the neutral sample.
- Opus 5.5 ran once (1 run, no spread between runs) and only on the 16 rule cases, without Atlas and with the full server: it is a second opinion, not a scoreboard.
- The checks read the code, not the rendered page: a rule that depends on judgment (tables for tabular data, toast or Alert) is not checked, and a static check can miss a case or flag a correct one; the calibration of 0.5.0 lists what it accepts.
- `--fix` only corrects a hex color equal to one token value and an internal Atlas import. Every other rule is left for a person or the agent, so "valid after --fix" is close to "valid" by design.
- The full server runs let the model call the same validate_screen that grades the screen; the first draft is the number that does not depend on it.
- On the 16 rule cases, 5 of the 8 new rules never fired: one-primary-action, status-color-icon-text, visible-labels, confirm-destructive and labels-say-what-happens (confirm-destructive fired twice, on the official cases). Read by hand (mostly the first run of each of those cases), the screens already followed the rule (one default Button beside outline ones, fields named with a label or an aria-label in a filter bar, deletes confirmed in an AlertDialog, buttons such as "Keep editing" and "Discard changes"), and one status screen set its colors through a variable, which the check skips by design. The cases did not provoke those mistakes, so this run does not say how well those 5 checks catch them; the unit tests and the calibration of 0.5.0 do.
- `--fix` corrected 0 issues in every set: every hard-coded color the models wrote was a Tailwind palette class (no screen had a hex value), for which `--fix` only suggests a token, and no screen imported from Atlas internals.
- The runs used the validate_screen tool description of that commit, which named only the 4 code checks. The released 0.5.0 description lists the usage rules too, so a model with the release may fix more on its own; the release then closed gaps in some rule exceptions, and grading the saved screens again with the released rules gives the same counts, rule by rule.
