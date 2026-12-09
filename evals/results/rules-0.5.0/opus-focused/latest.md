# Atlas evaluation

Same model, same 16 prompts, without the Atlas MCP server, with its four lookup tools only, and with all five (lookups plus `validate_screen`).

- Model: `claude-opus-5-5` · n = 16 prompts × 1 runs per variant · numbers are mean ± standard deviation across runs
- Run: 2026-12-07T19:38:22.814Z · Atlas v0.4.0 · prompts 8a519b72
- Render test: the real Atlas components
- Total cost: $4.90 (limit $8.00)

| Metric                    | Without Atlas | Lookups only | Full server: first draft | Full server: final      |
| ------------------------- | ------------- | ------------ | ------------------------ | ----------------------- |
| Valid screens             | 0% ± 0%       | not run      | 100% ± 0%                | 100% ± 0%               |
| Render test passed        | 31.3% ± 0%    | not run      | 100% ± 0%                | 100% ± 0%               |
| Issues per screen         | 6.19 ± 0      | not run      | 0 ± 0                    | 0 ± 0                   |
| Tokens per screen         | 5406 ± 0      | not run      | —                        | 52600 ± 0               |
| Tool calls per screen     | 0             | not run      | —                        | 8.7 (1 validate_screen) |
| Cost per run (16 screens) | $1.66         | not run      | —                        | $3.24                   |

The first draft is the file the model sent to its first `validate_screen` call (or its final file when it never called it).

Issues by rule, all runs. Without: unknown-component 74, invalid-prop 16, hard-coded-color 3, borders-not-shadows 2, no-pills 2, amber-means-example 2. Lookups only: none. Full server: none.

## Per screen

| Run | Case                   | Variant     | Valid | Rendered | Issues | First draft valid | Tool calls | Tokens | Cost    |
| --- | ---------------------- | ----------- | ----- | -------- | ------ | ----------------- | ---------- | ------ | ------- |
| 1   | order-detail-actions   | without-mcp | no    | no       | 18     | —                 | 0          | 7758   | $0.15   |
| 1   | order-detail-actions   | with-mcp    | yes   | yes      | 0      | yes               | 7          | 32997  | $0.16   |
| 1   | product-editor-footer  | without-mcp | no    | no       | 12     | —                 | 0          | 7110   | $0.14   |
| 1   | product-editor-footer  | with-mcp    | yes   | yes      | 0      | yes               | 7          | 50521  | $0.15   |
| 1   | driver-availability    | without-mcp | no    | no       | 7      | —                 | 0          | 7290   | $0.14   |
| 1   | driver-availability    | with-mcp    | yes   | yes      | 0      | yes               | 8          | 36547  | $0.20   |
| 1   | supplier-sync-failed   | without-mcp | no    | yes      | 3      | —                 | 0          | 5078   | $0.0971 |
| 1   | supplier-sync-failed   | with-mcp    | yes   | yes      | 0      | yes               | 8          | 43750  | $0.17   |
| 1   | footer-newsletter      | without-mcp | no    | no       | 2      | —                 | 0          | 3708   | $0.0697 |
| 1   | footer-newsletter      | with-mcp    | yes   | yes      | 0      | yes               | 7          | 50641  | $0.17   |
| 1   | orders-filter-bar      | without-mcp | no    | no       | 5      | —                 | 0          | 5241   | $0.10   |
| 1   | orders-filter-bar      | with-mcp    | yes   | yes      | 0      | yes               | 8          | 43530  | $0.19   |
| 1   | saved-addresses        | without-mcp | no    | no       | 13     | —                 | 0          | 9680   | $0.19   |
| 1   | saved-addresses        | with-mcp    | yes   | yes      | 0      | yes               | 15         | 82702  | $0.39   |
| 1   | staff-access           | without-mcp | no    | no       | 17     | —                 | 0          | 6531   | $0.13   |
| 1   | staff-access           | with-mcp    | yes   | yes      | 0      | yes               | 10         | 58499  | $0.22   |
| 1   | featured-products      | without-mcp | no    | yes      | 1      | —                 | 0          | 4480   | $0.0851 |
| 1   | featured-products      | with-mcp    | yes   | yes      | 0      | yes               | 9          | 57478  | $0.21   |
| 1   | delivery-pass-plans    | without-mcp | no    | no       | 2      | —                 | 0          | 3753   | $0.0704 |
| 1   | delivery-pass-plans    | with-mcp    | yes   | yes      | 0      | yes               | 8          | 51185  | $0.18   |
| 1   | category-filters       | without-mcp | no    | yes      | 2      | —                 | 0          | 3627   | $0.0677 |
| 1   | category-filters       | with-mcp    | yes   | yes      | 0      | yes               | 5          | 26105  | $0.12   |
| 1   | product-dietary-tags   | without-mcp | no    | no       | 1      | —                 | 0          | 3247   | $0.0603 |
| 1   | product-dietary-tags   | with-mcp    | yes   | yes      | 0      | yes               | 9          | 55221  | $0.19   |
| 1   | sample-sales-overview  | without-mcp | no    | yes      | 3      | —                 | 0          | 5263   | $0.10   |
| 1   | sample-sales-overview  | with-mcp    | yes   | yes      | 0      | yes               | 9          | 54715  | $0.18   |
| 1   | autumn-promo-banner    | without-mcp | no    | yes      | 2      | —                 | 0          | 2622   | $0.0478 |
| 1   | autumn-promo-banner    | with-mcp    | yes   | yes      | 0      | yes               | 8          | 54180  | $0.14   |
| 1   | unsaved-changes-dialog | without-mcp | no    | no       | 10     | —                 | 0          | 5737   | $0.11   |
| 1   | unsaved-changes-dialog | with-mcp    | yes   | yes      | 0      | yes               | 11         | 79144  | $0.29   |
| 1   | help-contact-form      | without-mcp | no    | no       | 1      | —                 | 0          | 5368   | $0.10   |
| 1   | help-contact-form      | with-mcp    | yes   | yes      | 0      | yes               | 10         | 64392  | $0.28   |

Reproduce: `pnpm eval` (needs `ANTHROPIC_API_KEY`). Source: `evals/results/latest.json`.
