# Atlas evaluation

Same model, same 20 prompts, without the Atlas MCP server, with its four lookup tools only, and with all five (lookups plus `validate_screen`).

- Model: `claude-haiku-5-5` · n = 20 prompts × 3 runs per variant · numbers are mean ± standard deviation across runs
- Run: 2026-12-07T19:43:10.596Z · Atlas v0.4.0 · prompts 8a519b72
- Render test: the real Atlas components
- Total cost: $0.87 (limit $3.00)

| Metric                    | Without Atlas | Lookups only | Full server: first draft | Full server: final        |
| ------------------------- | ------------- | ------------ | ------------------------ | ------------------------- |
| Valid screens             | 23.3% ± 2.9%  | 95% ± 0%     | 96.7% ± 2.9%             | 100% ± 0%                 |
| Render test passed        | 40% ± 5%      | 98.3% ± 2.9% | 98.3% ± 2.9%             | 100% ± 0%                 |
| Issues per screen         | 3.33 ± 0.76   | 0.03 ± 0.03  | 0.02 ± 0.03              | 0 ± 0                     |
| Tokens per screen         | 5195 ± 75     | 35061 ± 1343 | —                        | 63023 ± 4777              |
| Tool calls per screen     | 0             | 8.8          | —                        | 9.8 (1.3 validate_screen) |
| Cost per run (20 screens) | $0.0497       | $0.0988      | —                        | $0.14                     |

The first draft is the file the model sent to its first `validate_screen` call (or its final file when it never called it).

Issues by rule, all runs. Without: unknown-component 96, hard-coded-color 78, invalid-prop 21, no-pills 2, confirm-destructive 2, borders-not-shadows 1. Lookups only: amber-means-example 1, invalid-prop 1. Full server: none.

## Per screen

| Run | Case                  | Variant     | Valid | Rendered | Issues | First draft valid | Tool calls | Tokens | Cost    |
| --- | --------------------- | ----------- | ----- | -------- | ------ | ----------------- | ---------- | ------ | ------- |
| 1   | orders-table          | without-mcp | yes   | yes      | 0      | —                 | 0          | 2965   | $0.0014 |
| 1   | orders-table          | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 25891  | $0.0039 |
| 1   | orders-table          | with-mcp    | yes   | yes      | 0      | yes               | 8          | 47584  | $0.0056 |
| 1   | product-form          | without-mcp | no    | no       | 1      | —                 | 0          | 4804   | $0.0023 |
| 1   | product-form          | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 35783  | $0.0043 |
| 1   | product-form          | with-mcp    | yes   | yes      | 0      | yes               | 11         | 86833  | $0.0082 |
| 1   | sales-dashboard       | without-mcp | no    | yes      | 6      | —                 | 0          | 7001   | $0.0034 |
| 1   | sales-dashboard       | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 44281  | $0.0055 |
| 1   | sales-dashboard       | with-mcp    | yes   | yes      | 0      | yes               | 8          | 54256  | $0.0081 |
| 1   | empty-orders          | without-mcp | yes   | yes      | 0      | —                 | 0          | 2595   | $0.0012 |
| 1   | empty-orders          | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 24593  | $0.0035 |
| 1   | empty-orders          | with-mcp    | yes   | yes      | 0      | yes               | 10         | 61514  | $0.0046 |
| 1   | checkout-error        | without-mcp | no    | no       | 2      | —                 | 0          | 5106   | $0.0024 |
| 1   | checkout-error        | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 41347  | $0.0058 |
| 1   | checkout-error        | with-mcp    | yes   | yes      | 0      | yes               | 10         | 87783  | $0.0093 |
| 1   | delete-product-dialog | without-mcp | no    | no       | 9      | —                 | 0          | 3001   | $0.0014 |
| 1   | delete-product-dialog | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 39296  | $0.0050 |
| 1   | delete-product-dialog | with-mcp    | yes   | yes      | 0      | yes               | 10         | 97089  | $0.0070 |
| 1   | inventory-low-stock   | without-mcp | no    | yes      | 1      | —                 | 0          | 3445   | $0.0016 |
| 1   | inventory-low-stock   | docs-mcp    | yes   | yes      | 0      | —                 | 12         | 47218  | $0.0052 |
| 1   | inventory-low-stock   | with-mcp    | yes   | yes      | 0      | yes               | 12         | 90613  | $0.0083 |
| 1   | customer-profile      | without-mcp | no    | no       | 5      | —                 | 0          | 6089   | $0.0029 |
| 1   | customer-profile      | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 30837  | $0.0055 |
| 1   | customer-profile      | with-mcp    | yes   | yes      | 0      | yes               | 14         | 104323 | $0.0110 |
| 1   | delivery-slot-picker  | without-mcp | yes   | yes      | 0      | —                 | 0          | 4748   | $0.0023 |
| 1   | delivery-slot-picker  | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 28558  | $0.0047 |
| 1   | delivery-slot-picker  | with-mcp    | yes   | yes      | 0      | yes               | 10         | 65586  | $0.0072 |
| 1   | command-search        | without-mcp | no    | no       | 1      | —                 | 0          | 5900   | $0.0028 |
| 1   | command-search        | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 38892  | $0.0043 |
| 1   | command-search        | with-mcp    | yes   | yes      | 0      | yes               | 6          | 35600  | $0.0055 |
| 1   | mobile-filters-sheet  | without-mcp | no    | no       | 4      | —                 | 0          | 6973   | $0.0034 |
| 1   | mobile-filters-sheet  | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 46206  | $0.0077 |
| 1   | mobile-filters-sheet  | with-mcp    | yes   | yes      | 0      | yes               | 11         | 71031  | $0.0083 |
| 1   | order-detail          | without-mcp | no    | no       | 14     | —                 | 0          | 5983   | $0.0029 |
| 1   | order-detail          | docs-mcp    | yes   | yes      | 0      | —                 | 11         | 43564  | $0.0062 |
| 1   | order-detail          | with-mcp    | yes   | yes      | 0      | yes               | 10         | 45522  | $0.0073 |
| 1   | settings-store        | without-mcp | no    | no       | 2      | —                 | 0          | 5556   | $0.0027 |
| 1   | settings-store        | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 37604  | $0.0046 |
| 1   | settings-store        | with-mcp    | yes   | yes      | 0      | yes               | 10         | 50345  | $0.0057 |
| 1   | loading-orders        | without-mcp | yes   | yes      | 0      | —                 | 0          | 4783   | $0.0023 |
| 1   | loading-orders        | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 33539  | $0.0042 |
| 1   | loading-orders        | with-mcp    | yes   | yes      | 0      | yes               | 8          | 32717  | $0.0041 |
| 1   | supplier-invite       | without-mcp | no    | no       | 1      | —                 | 0          | 5637   | $0.0027 |
| 1   | supplier-invite       | docs-mcp    | yes   | yes      | 0      | —                 | 11         | 42512  | $0.0050 |
| 1   | supplier-invite       | with-mcp    | yes   | yes      | 0      | yes               | 10         | 42319  | $0.0061 |
| 1   | promotions-list       | without-mcp | no    | no       | 1      | —                 | 0          | 7343   | $0.0036 |
| 1   | promotions-list       | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 27429  | $0.0046 |
| 1   | promotions-list       | with-mcp    | yes   | yes      | 0      | yes               | 10         | 58763  | $0.0074 |
| 1   | refund-success        | without-mcp | no    | no       | 6      | —                 | 0          | 3162   | $0.0015 |
| 1   | refund-success        | docs-mcp    | no    | no       | 0      | —                 | 8          | 28661  | $0.0046 |
| 1   | refund-success        | with-mcp    | yes   | yes      | 0      | yes               | 8          | 49677  | $0.0053 |
| 1   | staff-permissions     | without-mcp | no    | yes      | 1      | —                 | 0          | 3637   | $0.0017 |
| 1   | staff-permissions     | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 29467  | $0.0035 |
| 1   | staff-permissions     | with-mcp    | yes   | yes      | 0      | yes               | 12         | 64998  | $0.0063 |
| 1   | offline-banner        | without-mcp | no    | no       | 2      | —                 | 0          | 9042   | $0.0044 |
| 1   | offline-banner        | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 38206  | $0.0090 |
| 1   | offline-banner        | with-mcp    | yes   | yes      | 0      | yes               | 10         | 69348  | $0.0118 |
| 1   | weekly-report-card    | without-mcp | yes   | yes      | 0      | —                 | 0          | 4621   | $0.0022 |
| 1   | weekly-report-card    | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 28215  | $0.0051 |
| 1   | weekly-report-card    | with-mcp    | yes   | yes      | 0      | yes               | 9          | 51458  | $0.0067 |
| 2   | orders-table          | without-mcp | yes   | yes      | 0      | —                 | 0          | 3657   | $0.0017 |
| 2   | orders-table          | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 27595  | $0.0030 |
| 2   | orders-table          | with-mcp    | yes   | yes      | 0      | yes               | 8          | 55416  | $0.0054 |
| 2   | product-form          | without-mcp | no    | no       | 1      | —                 | 0          | 4730   | $0.0022 |
| 2   | product-form          | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 31026  | $0.0047 |
| 2   | product-form          | with-mcp    | yes   | yes      | 0      | yes               | 8          | 35913  | $0.0049 |
| 2   | sales-dashboard       | without-mcp | no    | yes      | 7      | —                 | 0          | 7329   | $0.0035 |
| 2   | sales-dashboard       | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 28599  | $0.0052 |
| 2   | sales-dashboard       | with-mcp    | yes   | yes      | 0      | yes               | 8          | 57206  | $0.0087 |
| 2   | empty-orders          | without-mcp | yes   | yes      | 0      | —                 | 0          | 2859   | $0.0013 |
| 2   | empty-orders          | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 42758  | $0.0038 |
| 2   | empty-orders          | with-mcp    | yes   | yes      | 0      | yes               | 8          | 45527  | $0.0044 |
| 2   | checkout-error        | without-mcp | no    | no       | 2      | —                 | 0          | 5710   | $0.0027 |
| 2   | checkout-error        | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 40890  | $0.0065 |
| 2   | checkout-error        | with-mcp    | yes   | yes      | 0      | yes               | 9          | 66310  | $0.0083 |
| 2   | delete-product-dialog | without-mcp | no    | no       | 9      | —                 | 0          | 3149   | $0.0015 |
| 2   | delete-product-dialog | docs-mcp    | no    | yes      | 1      | —                 | 7          | 26720  | $0.0039 |
| 2   | delete-product-dialog | with-mcp    | yes   | yes      | 0      | yes               | 8          | 34867  | $0.0042 |
| 2   | inventory-low-stock   | without-mcp | no    | yes      | 1      | —                 | 0          | 4671   | $0.0022 |
| 2   | inventory-low-stock   | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 27405  | $0.0037 |
| 2   | inventory-low-stock   | with-mcp    | yes   | yes      | 0      | yes               | 11         | 61439  | $0.0053 |
| 2   | customer-profile      | without-mcp | no    | no       | 6      | —                 | 0          | 7364   | $0.0036 |
| 2   | customer-profile      | docs-mcp    | yes   | yes      | 0      | —                 | 11         | 44101  | $0.0064 |
| 2   | customer-profile      | with-mcp    | yes   | yes      | 0      | no                | 14         | 109834 | $0.0107 |
| 2   | delivery-slot-picker  | without-mcp | no    | no       | 1      | —                 | 0          | 5374   | $0.0026 |
| 2   | delivery-slot-picker  | docs-mcp    | yes   | yes      | 0      | —                 | 11         | 47012  | $0.0054 |
| 2   | delivery-slot-picker  | with-mcp    | yes   | yes      | 0      | yes               | 10         | 80705  | $0.0073 |
| 2   | command-search        | without-mcp | no    | yes      | 24     | —                 | 0          | 6122   | $0.0030 |
| 2   | command-search        | docs-mcp    | yes   | yes      | 0      | —                 | 4          | 24013  | $0.0032 |
| 2   | command-search        | with-mcp    | yes   | yes      | 0      | yes               | 7          | 52240  | $0.0067 |
| 2   | mobile-filters-sheet  | without-mcp | no    | no       | 4      | —                 | 0          | 6919   | $0.0033 |
| 2   | mobile-filters-sheet  | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 46358  | $0.0075 |
| 2   | mobile-filters-sheet  | with-mcp    | yes   | yes      | 0      | yes               | 12         | 77301  | $0.0097 |
| 2   | order-detail          | without-mcp | no    | no       | 3      | —                 | 0          | 4580   | $0.0022 |
| 2   | order-detail          | docs-mcp    | yes   | yes      | 0      | —                 | 11         | 40847  | $0.0051 |
| 2   | order-detail          | with-mcp    | yes   | yes      | 0      | yes               | 8          | 41288  | $0.0062 |
| 2   | settings-store        | without-mcp | no    | no       | 2      | —                 | 0          | 5080   | $0.0024 |
| 2   | settings-store        | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 39426  | $0.0053 |
| 2   | settings-store        | with-mcp    | yes   | yes      | 0      | yes               | 10         | 53188  | $0.0057 |
| 2   | loading-orders        | without-mcp | no    | yes      | 15     | —                 | 0          | 5330   | $0.0026 |
| 2   | loading-orders        | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 24486  | $0.0035 |
| 2   | loading-orders        | with-mcp    | yes   | yes      | 0      | yes               | 8          | 54402  | $0.0050 |
| 2   | supplier-invite       | without-mcp | no    | no       | 1      | —                 | 0          | 5356   | $0.0026 |
| 2   | supplier-invite       | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 31969  | $0.0056 |
| 2   | supplier-invite       | with-mcp    | yes   | yes      | 0      | yes               | 11         | 67107  | $0.0064 |
| 2   | promotions-list       | without-mcp | yes   | yes      | 0      | —                 | 0          | 3878   | $0.0018 |
| 2   | promotions-list       | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 29341  | $0.0053 |
| 2   | promotions-list       | with-mcp    | yes   | yes      | 0      | yes               | 9          | 62569  | $0.0083 |
| 2   | refund-success        | without-mcp | no    | no       | 5      | —                 | 0          | 3194   | $0.0015 |
| 2   | refund-success        | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 18354  | $0.0027 |
| 2   | refund-success        | with-mcp    | yes   | yes      | 0      | yes               | 8          | 31774  | $0.0034 |
| 2   | staff-permissions     | without-mcp | yes   | yes      | 0      | —                 | 0          | 3986   | $0.0019 |
| 2   | staff-permissions     | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 31055  | $0.0034 |
| 2   | staff-permissions     | with-mcp    | yes   | yes      | 0      | yes               | 10         | 48322  | $0.0049 |
| 2   | offline-banner        | without-mcp | no    | no       | 2      | —                 | 0          | 9622   | $0.0047 |
| 2   | offline-banner        | docs-mcp    | yes   | yes      | 0      | —                 | 11         | 38900  | $0.0090 |
| 2   | offline-banner        | with-mcp    | yes   | yes      | 0      | yes               | 11         | 71383  | $0.0114 |
| 2   | weekly-report-card    | without-mcp | no    | yes      | 1      | —                 | 0          | 5038   | $0.0024 |
| 2   | weekly-report-card    | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 29772  | $0.0054 |
| 2   | weekly-report-card    | with-mcp    | yes   | yes      | 0      | yes               | 9          | 54874  | $0.0059 |
| 3   | orders-table          | without-mcp | yes   | yes      | 0      | —                 | 0          | 3497   | $0.0016 |
| 3   | orders-table          | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 27254  | $0.0024 |
| 3   | orders-table          | with-mcp    | yes   | yes      | 0      | yes               | 9          | 67483  | $0.0062 |
| 3   | product-form          | without-mcp | no    | no       | 1      | —                 | 0          | 4738   | $0.0022 |
| 3   | product-form          | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 36836  | $0.0046 |
| 3   | product-form          | with-mcp    | yes   | yes      | 0      | yes               | 11         | 71601  | $0.0074 |
| 3   | sales-dashboard       | without-mcp | no    | yes      | 6      | —                 | 0          | 5847   | $0.0028 |
| 3   | sales-dashboard       | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 26050  | $0.0042 |
| 3   | sales-dashboard       | with-mcp    | yes   | yes      | 0      | yes               | 8          | 56488  | $0.0086 |
| 3   | empty-orders          | without-mcp | yes   | yes      | 0      | —                 | 0          | 2425   | $0.0011 |
| 3   | empty-orders          | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24678  | $0.0033 |
| 3   | empty-orders          | with-mcp    | yes   | yes      | 0      | yes               | 9          | 62006  | $0.0042 |
| 3   | checkout-error        | without-mcp | no    | no       | 2      | —                 | 0          | 6273   | $0.0030 |
| 3   | checkout-error        | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 33420  | $0.0068 |
| 3   | checkout-error        | with-mcp    | yes   | yes      | 0      | yes               | 11         | 90623  | $0.0083 |
| 3   | delete-product-dialog | without-mcp | no    | no       | 9      | —                 | 0          | 3537   | $0.0017 |
| 3   | delete-product-dialog | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 20542  | $0.0027 |
| 3   | delete-product-dialog | with-mcp    | yes   | yes      | 0      | yes               | 8          | 58421  | $0.0055 |
| 3   | inventory-low-stock   | without-mcp | no    | yes      | 1      | —                 | 0          | 4060   | $0.0019 |
| 3   | inventory-low-stock   | docs-mcp    | yes   | yes      | 0      | —                 | 11         | 58456  | $0.0050 |
| 3   | inventory-low-stock   | with-mcp    | yes   | yes      | 0      | yes               | 12         | 67764  | $0.0062 |
| 3   | customer-profile      | without-mcp | no    | no       | 5      | —                 | 0          | 5626   | $0.0027 |
| 3   | customer-profile      | docs-mcp    | yes   | yes      | 0      | —                 | 11         | 43201  | $0.0057 |
| 3   | customer-profile      | with-mcp    | yes   | yes      | 0      | yes               | 14         | 111106 | $0.0107 |
| 3   | delivery-slot-picker  | without-mcp | no    | no       | 1      | —                 | 0          | 5117   | $0.0024 |
| 3   | delivery-slot-picker  | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 47767  | $0.0053 |
| 3   | delivery-slot-picker  | with-mcp    | yes   | yes      | 0      | yes               | 10         | 91988  | $0.0104 |
| 3   | command-search        | without-mcp | yes   | yes      | 0      | —                 | 0          | 4408   | $0.0021 |
| 3   | command-search        | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 25827  | $0.0032 |
| 3   | command-search        | with-mcp    | yes   | yes      | 0      | yes               | 6          | 33459  | $0.0048 |
| 3   | mobile-filters-sheet  | without-mcp | no    | no       | 7      | —                 | 0          | 6493   | $0.0031 |
| 3   | mobile-filters-sheet  | docs-mcp    | yes   | yes      | 0      | —                 | 13         | 48240  | $0.0071 |
| 3   | mobile-filters-sheet  | with-mcp    | yes   | yes      | 0      | yes               | 12         | 73838  | $0.0085 |
| 3   | order-detail          | without-mcp | no    | no       | 11     | —                 | 0          | 5362   | $0.0026 |
| 3   | order-detail          | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 24236  | $0.0046 |
| 3   | order-detail          | with-mcp    | yes   | yes      | 0      | yes               | 11         | 70123  | $0.0092 |
| 3   | settings-store        | without-mcp | no    | no       | 2      | —                 | 0          | 7380   | $0.0036 |
| 3   | settings-store        | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 38802  | $0.0048 |
| 3   | settings-store        | with-mcp    | yes   | yes      | 0      | yes               | 11         | 91322  | $0.0088 |
| 3   | loading-orders        | without-mcp | yes   | yes      | 0      | —                 | 0          | 4845   | $0.0023 |
| 3   | loading-orders        | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 51888  | $0.0049 |
| 3   | loading-orders        | with-mcp    | yes   | yes      | 0      | yes               | 9          | 45621  | $0.0042 |
| 3   | supplier-invite       | without-mcp | no    | no       | 2      | —                 | 0          | 5486   | $0.0026 |
| 3   | supplier-invite       | docs-mcp    | yes   | yes      | 0      | —                 | 11         | 42574  | $0.0056 |
| 3   | supplier-invite       | with-mcp    | yes   | yes      | 0      | yes               | 11         | 69834  | $0.0073 |
| 3   | promotions-list       | without-mcp | no    | no       | 1      | —                 | 0          | 5913   | $0.0028 |
| 3   | promotions-list       | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 45460  | $0.0045 |
| 3   | promotions-list       | with-mcp    | yes   | yes      | 0      | yes               | 9          | 36206  | $0.0041 |
| 3   | refund-success        | without-mcp | no    | no       | 2      | —                 | 0          | 4385   | $0.0021 |
| 3   | refund-success        | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 26867  | $0.0036 |
| 3   | refund-success        | with-mcp    | yes   | yes      | 0      | yes               | 8          | 45084  | $0.0044 |
| 3   | staff-permissions     | without-mcp | yes   | yes      | 0      | —                 | 0          | 3901   | $0.0018 |
| 3   | staff-permissions     | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 32505  | $0.0038 |
| 3   | staff-permissions     | with-mcp    | yes   | yes      | 0      | no                | 11         | 68803  | $0.0061 |
| 3   | offline-banner        | without-mcp | no    | no       | 2      | —                 | 0          | 10428  | $0.0051 |
| 3   | offline-banner        | docs-mcp    | no    | yes      | 1      | —                 | 10         | 37627  | $0.0085 |
| 3   | offline-banner        | with-mcp    | yes   | yes      | 0      | yes               | 13         | 85004  | $0.0123 |
| 3   | weekly-report-card    | without-mcp | no    | no       | 8      | —                 | 0          | 5661   | $0.0027 |
| 3   | weekly-report-card    | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 28693  | $0.0051 |
| 3   | weekly-report-card    | with-mcp    | yes   | yes      | 0      | yes               | 9          | 55579  | $0.0061 |

Reproduce: `pnpm eval` (needs `ANTHROPIC_API_KEY`). Source: `evals/results/latest.json`.
