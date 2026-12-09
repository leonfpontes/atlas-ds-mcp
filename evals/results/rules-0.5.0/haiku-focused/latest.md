# Atlas evaluation

Same model, same 16 prompts, without the Atlas MCP server, with its four lookup tools only, and with all five (lookups plus `validate_screen`).

- Model: `claude-haiku-5-5` · n = 16 prompts × 3 runs per variant · numbers are mean ± standard deviation across runs
- Run: 2026-12-07T19:50:17.182Z · Atlas v0.5.0 · prompts 8a519b72
- Render test: the real Atlas components
- Total cost: $0.48 (limit $3.00)

| Metric                    | Without Atlas | Lookups only | Full server: first draft | Full server: final        |
| ------------------------- | ------------- | ------------ | ------------------------ | ------------------------- |
| Valid screens             | 10.4% ± 3.6%  | 95.8% ± 3.6% | 93.8% ± 0%               | 100% ± 0%                 |
| Render test passed        | 58.3% ± 3.6%  | 100% ± 0%    | 100% ± 0%                | 100% ± 0%                 |
| Issues per screen         | 4.83 ± 0.4    | 0.08 ± 0.1   | 0.08 ± 0.04              | 0 ± 0                     |
| Tokens per screen         | 3876 ± 169    | 26559 ± 1608 | —                        | 51099 ± 4087              |
| Tool calls per screen     | 0             | 6.5          | —                        | 7.9 (1.1 validate_screen) |
| Cost per run (16 screens) | $0.0292       | $0.0553      | —                        | $0.0762                   |

The first draft is the file the model sent to its first `validate_screen` call (or its final file when it never called it).

Issues by rule, all runs. Without: unknown-component 122, borders-not-shadows 10, hard-coded-color 54, invalid-prop 34, no-pills 9, amber-means-example 3. Lookups only: invalid-prop 4. Full server: none.

## Per screen

| Run | Case                   | Variant     | Valid | Rendered | Issues | First draft valid | Tool calls | Tokens | Cost    |
| --- | ---------------------- | ----------- | ----- | -------- | ------ | ----------------- | ---------- | ------ | ------- |
| 1   | order-detail-actions   | without-mcp | no    | no       | 12     | —                 | 0          | 4148   | $0.0020 |
| 1   | order-detail-actions   | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 26737  | $0.0041 |
| 1   | order-detail-actions   | with-mcp    | yes   | yes      | 0      | yes               | 8          | 48838  | $0.0056 |
| 1   | product-editor-footer  | without-mcp | no    | yes      | 2      | —                 | 0          | 4003   | $0.0019 |
| 1   | product-editor-footer  | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 16938  | $0.0019 |
| 1   | product-editor-footer  | with-mcp    | yes   | yes      | 0      | yes               | 5          | 25426  | $0.0020 |
| 1   | driver-availability    | without-mcp | no    | no       | 7      | —                 | 0          | 4577   | $0.0022 |
| 1   | driver-availability    | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24689  | $0.0035 |
| 1   | driver-availability    | with-mcp    | yes   | yes      | 0      | yes               | 7          | 43665  | $0.0046 |
| 1   | supplier-sync-failed   | without-mcp | no    | yes      | 1      | —                 | 0          | 2731   | $0.0013 |
| 1   | supplier-sync-failed   | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 17291  | $0.0021 |
| 1   | supplier-sync-failed   | with-mcp    | yes   | yes      | 0      | yes               | 7          | 29908  | $0.0028 |
| 1   | footer-newsletter      | without-mcp | no    | no       | 1      | —                 | 0          | 3067   | $0.0014 |
| 1   | footer-newsletter      | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 22993  | $0.0033 |
| 1   | footer-newsletter      | with-mcp    | yes   | yes      | 0      | yes               | 6          | 40634  | $0.0041 |
| 1   | orders-filter-bar      | without-mcp | no    | yes      | 2      | —                 | 0          | 3256   | $0.0015 |
| 1   | orders-filter-bar      | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 17795  | $0.0029 |
| 1   | orders-filter-bar      | with-mcp    | yes   | yes      | 0      | yes               | 6          | 31076  | $0.0041 |
| 1   | saved-addresses        | without-mcp | no    | no       | 13     | —                 | 0          | 6961   | $0.0034 |
| 1   | saved-addresses        | docs-mcp    | no    | yes      | 3      | —                 | 12         | 44543  | $0.0072 |
| 1   | saved-addresses        | with-mcp    | yes   | yes      | 0      | yes               | 14         | 84827  | $0.0117 |
| 1   | staff-access           | without-mcp | no    | no       | 12     | —                 | 0          | 4630   | $0.0022 |
| 1   | staff-access           | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 40127  | $0.0049 |
| 1   | staff-access           | with-mcp    | yes   | yes      | 0      | no                | 9          | 58442  | $0.0075 |
| 1   | featured-products      | without-mcp | no    | yes      | 5      | —                 | 0          | 3927   | $0.0019 |
| 1   | featured-products      | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24856  | $0.0035 |
| 1   | featured-products      | with-mcp    | yes   | yes      | 0      | yes               | 8          | 45465  | $0.0045 |
| 1   | delivery-pass-plans    | without-mcp | no    | yes      | 1      | —                 | 0          | 2353   | $0.0011 |
| 1   | delivery-pass-plans    | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24430  | $0.0037 |
| 1   | delivery-pass-plans    | with-mcp    | yes   | yes      | 0      | yes               | 9          | 62002  | $0.0048 |
| 1   | category-filters       | without-mcp | no    | yes      | 2      | —                 | 0          | 2917   | $0.0013 |
| 1   | category-filters       | docs-mcp    | yes   | yes      | 0      | —                 | 4          | 23246  | $0.0035 |
| 1   | category-filters       | with-mcp    | yes   | yes      | 0      | yes               | 5          | 42941  | $0.0049 |
| 1   | product-dietary-tags   | without-mcp | yes   | yes      | 0      | —                 | 0          | 2885   | $0.0013 |
| 1   | product-dietary-tags   | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 25421  | $0.0035 |
| 1   | product-dietary-tags   | with-mcp    | yes   | yes      | 0      | yes               | 9          | 58543  | $0.0055 |
| 1   | sample-sales-overview  | without-mcp | no    | yes      | 11     | —                 | 0          | 3582   | $0.0017 |
| 1   | sample-sales-overview  | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24788  | $0.0036 |
| 1   | sample-sales-overview  | with-mcp    | yes   | yes      | 0      | yes               | 7          | 63247  | $0.0046 |
| 1   | autumn-promo-banner    | without-mcp | yes   | yes      | 0      | —                 | 0          | 2135   | $0.0010 |
| 1   | autumn-promo-banner    | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 21152  | $0.0026 |
| 1   | autumn-promo-banner    | with-mcp    | yes   | yes      | 0      | yes               | 6          | 37135  | $0.0031 |
| 1   | unsaved-changes-dialog | without-mcp | no    | no       | 11     | —                 | 0          | 6017   | $0.0029 |
| 1   | unsaved-changes-dialog | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 44320  | $0.0055 |
| 1   | unsaved-changes-dialog | with-mcp    | yes   | yes      | 0      | yes               | 5          | 29127  | $0.0036 |
| 1   | help-contact-form      | without-mcp | no    | no       | 1      | —                 | 0          | 3524   | $0.0017 |
| 1   | help-contact-form      | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 37116  | $0.0047 |
| 1   | help-contact-form      | with-mcp    | yes   | yes      | 0      | yes               | 10         | 61390  | $0.0064 |
| 2   | order-detail-actions   | without-mcp | no    | no       | 11     | —                 | 0          | 4177   | $0.0020 |
| 2   | order-detail-actions   | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 26086  | $0.0019 |
| 2   | order-detail-actions   | with-mcp    | yes   | yes      | 0      | yes               | 9          | 62926  | $0.0058 |
| 2   | product-editor-footer  | without-mcp | yes   | yes      | 0      | —                 | 0          | 3953   | $0.0019 |
| 2   | product-editor-footer  | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 25900  | $0.0022 |
| 2   | product-editor-footer  | with-mcp    | yes   | yes      | 0      | yes               | 6          | 29666  | $0.0026 |
| 2   | driver-availability    | without-mcp | no    | no       | 4      | —                 | 0          | 4805   | $0.0023 |
| 2   | driver-availability    | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 33670  | $0.0039 |
| 2   | driver-availability    | with-mcp    | yes   | yes      | 0      | yes               | 7          | 44458  | $0.0043 |
| 2   | supplier-sync-failed   | without-mcp | no    | yes      | 1      | —                 | 0          | 2447   | $0.0011 |
| 2   | supplier-sync-failed   | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 40013  | $0.0034 |
| 2   | supplier-sync-failed   | with-mcp    | yes   | yes      | 0      | no                | 8          | 41970  | $0.0031 |
| 2   | footer-newsletter      | without-mcp | no    | yes      | 1      | —                 | 0          | 2899   | $0.0013 |
| 2   | footer-newsletter      | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24952  | $0.0034 |
| 2   | footer-newsletter      | with-mcp    | yes   | yes      | 0      | yes               | 6          | 42185  | $0.0044 |
| 2   | orders-filter-bar      | without-mcp | no    | yes      | 1      | —                 | 0          | 3807   | $0.0018 |
| 2   | orders-filter-bar      | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 25431  | $0.0029 |
| 2   | orders-filter-bar      | with-mcp    | yes   | yes      | 0      | yes               | 9          | 42133  | $0.0043 |
| 2   | saved-addresses        | without-mcp | no    | no       | 13     | —                 | 0          | 7213   | $0.0035 |
| 2   | saved-addresses        | docs-mcp    | yes   | yes      | 0      | —                 | 13         | 48351  | $0.0073 |
| 2   | saved-addresses        | with-mcp    | yes   | yes      | 0      | yes               | 14         | 116064 | $0.0124 |
| 2   | staff-access           | without-mcp | no    | no       | 10     | —                 | 0          | 4643   | $0.0022 |
| 2   | staff-access           | docs-mcp    | yes   | yes      | 0      | —                 | 8          | 36759  | $0.0041 |
| 2   | staff-access           | with-mcp    | yes   | yes      | 0      | yes               | 11         | 65206  | $0.0048 |
| 2   | featured-products      | without-mcp | no    | yes      | 3      | —                 | 0          | 2489   | $0.0011 |
| 2   | featured-products      | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24719  | $0.0037 |
| 2   | featured-products      | with-mcp    | yes   | yes      | 0      | yes               | 6          | 42045  | $0.0041 |
| 2   | delivery-pass-plans    | without-mcp | no    | yes      | 1      | —                 | 0          | 2473   | $0.0011 |
| 2   | delivery-pass-plans    | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24798  | $0.0034 |
| 2   | delivery-pass-plans    | with-mcp    | yes   | yes      | 0      | yes               | 9          | 59158  | $0.0044 |
| 2   | category-filters       | without-mcp | no    | yes      | 4      | —                 | 0          | 3041   | $0.0014 |
| 2   | category-filters       | docs-mcp    | yes   | yes      | 0      | —                 | 4          | 17049  | $0.0025 |
| 2   | category-filters       | with-mcp    | yes   | yes      | 0      | yes               | 7          | 59804  | $0.0053 |
| 2   | product-dietary-tags   | without-mcp | no    | yes      | 4      | —                 | 0          | 3645   | $0.0017 |
| 2   | product-dietary-tags   | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 17812  | $0.0024 |
| 2   | product-dietary-tags   | with-mcp    | yes   | yes      | 0      | yes               | 8          | 46220  | $0.0047 |
| 2   | sample-sales-overview  | without-mcp | no    | yes      | 5      | —                 | 0          | 2355   | $0.0011 |
| 2   | sample-sales-overview  | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 23948  | $0.0030 |
| 2   | sample-sales-overview  | with-mcp    | yes   | yes      | 0      | yes               | 9          | 71214  | $0.0043 |
| 2   | autumn-promo-banner    | without-mcp | yes   | yes      | 0      | —                 | 0          | 1851   | $0.0008 |
| 2   | autumn-promo-banner    | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 21193  | $0.0024 |
| 2   | autumn-promo-banner    | with-mcp    | yes   | yes      | 0      | yes               | 7          | 56416  | $0.0035 |
| 2   | unsaved-changes-dialog | without-mcp | no    | no       | 11     | —                 | 0          | 6149   | $0.0030 |
| 2   | unsaved-changes-dialog | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 19127  | $0.0026 |
| 2   | unsaved-changes-dialog | with-mcp    | yes   | yes      | 0      | yes               | 8          | 51309  | $0.0032 |
| 2   | help-contact-form      | without-mcp | no    | no       | 1      | —                 | 0          | 4258   | $0.0020 |
| 2   | help-contact-form      | docs-mcp    | yes   | yes      | 0      | —                 | 10         | 33088  | $0.0040 |
| 2   | help-contact-form      | with-mcp    | yes   | yes      | 0      | yes               | 10         | 59152  | $0.0052 |
| 3   | order-detail-actions   | without-mcp | no    | no       | 12     | —                 | 0          | 4771   | $0.0023 |
| 3   | order-detail-actions   | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 27359  | $0.0026 |
| 3   | order-detail-actions   | with-mcp    | yes   | yes      | 0      | yes               | 9          | 71350  | $0.0065 |
| 3   | product-editor-footer  | without-mcp | no    | yes      | 2      | —                 | 0          | 3596   | $0.0017 |
| 3   | product-editor-footer  | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 17553  | $0.0020 |
| 3   | product-editor-footer  | with-mcp    | yes   | yes      | 0      | yes               | 6          | 37515  | $0.0026 |
| 3   | driver-availability    | without-mcp | no    | no       | 3      | —                 | 0          | 4578   | $0.0022 |
| 3   | driver-availability    | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24670  | $0.0034 |
| 3   | driver-availability    | with-mcp    | yes   | yes      | 0      | yes               | 9          | 81148  | $0.0064 |
| 3   | supplier-sync-failed   | without-mcp | no    | yes      | 1      | —                 | 0          | 3778   | $0.0018 |
| 3   | supplier-sync-failed   | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 23757  | $0.0029 |
| 3   | supplier-sync-failed   | with-mcp    | yes   | yes      | 0      | yes               | 6          | 28239  | $0.0025 |
| 3   | footer-newsletter      | without-mcp | no    | no       | 0      | —                 | 0          | 3324   | $0.0016 |
| 3   | footer-newsletter      | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 23004  | $0.0031 |
| 3   | footer-newsletter      | with-mcp    | yes   | yes      | 0      | yes               | 7          | 51274  | $0.0046 |
| 3   | orders-filter-bar      | without-mcp | no    | yes      | 1      | —                 | 0          | 3148   | $0.0015 |
| 3   | orders-filter-bar      | docs-mcp    | yes   | yes      | 0      | —                 | 4          | 16380  | $0.0024 |
| 3   | orders-filter-bar      | with-mcp    | yes   | yes      | 0      | yes               | 6          | 27952  | $0.0025 |
| 3   | saved-addresses        | without-mcp | no    | no       | 13     | —                 | 0          | 7082   | $0.0034 |
| 3   | saved-addresses        | docs-mcp    | yes   | yes      | 0      | —                 | 12         | 48739  | $0.0073 |
| 3   | saved-addresses        | with-mcp    | yes   | yes      | 0      | yes               | 13         | 67237  | $0.0087 |
| 3   | staff-access           | without-mcp | no    | no       | 12     | —                 | 0          | 4749   | $0.0023 |
| 3   | staff-access           | docs-mcp    | no    | yes      | 1      | —                 | 8          | 27824  | $0.0042 |
| 3   | staff-access           | with-mcp    | yes   | yes      | 0      | no                | 9          | 57213  | $0.0061 |
| 3   | featured-products      | without-mcp | no    | yes      | 10     | —                 | 0          | 2727   | $0.0013 |
| 3   | featured-products      | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 25334  | $0.0040 |
| 3   | featured-products      | with-mcp    | yes   | yes      | 0      | yes               | 8          | 59955  | $0.0041 |
| 3   | delivery-pass-plans    | without-mcp | no    | yes      | 1      | —                 | 0          | 2885   | $0.0013 |
| 3   | delivery-pass-plans    | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24213  | $0.0031 |
| 3   | delivery-pass-plans    | with-mcp    | yes   | yes      | 0      | yes               | 8          | 52310  | $0.0039 |
| 3   | category-filters       | without-mcp | no    | yes      | 2      | —                 | 0          | 3403   | $0.0016 |
| 3   | category-filters       | docs-mcp    | yes   | yes      | 0      | —                 | 4          | 16252  | $0.0021 |
| 3   | category-filters       | with-mcp    | yes   | yes      | 0      | yes               | 5          | 41198  | $0.0043 |
| 3   | product-dietary-tags   | without-mcp | yes   | yes      | 0      | —                 | 0          | 2399   | $0.0011 |
| 3   | product-dietary-tags   | docs-mcp    | yes   | yes      | 0      | —                 | 7          | 25436  | $0.0033 |
| 3   | product-dietary-tags   | with-mcp    | yes   | yes      | 0      | yes               | 8          | 46093  | $0.0046 |
| 3   | sample-sales-overview  | without-mcp | no    | yes      | 13     | —                 | 0          | 2612   | $0.0012 |
| 3   | sample-sales-overview  | docs-mcp    | yes   | yes      | 0      | —                 | 6          | 24120  | $0.0031 |
| 3   | sample-sales-overview  | with-mcp    | yes   | yes      | 0      | yes               | 8          | 59365  | $0.0046 |
| 3   | autumn-promo-banner    | without-mcp | no    | yes      | 1      | —                 | 0          | 2455   | $0.0011 |
| 3   | autumn-promo-banner    | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 22166  | $0.0026 |
| 3   | autumn-promo-banner    | with-mcp    | yes   | yes      | 0      | yes               | 7          | 41707  | $0.0033 |
| 3   | unsaved-changes-dialog | without-mcp | no    | no       | 9      | —                 | 0          | 7961   | $0.0039 |
| 3   | unsaved-changes-dialog | docs-mcp    | yes   | yes      | 0      | —                 | 5          | 16961  | $0.0023 |
| 3   | unsaved-changes-dialog | with-mcp    | yes   | yes      | 0      | yes               | 5          | 28577  | $0.0028 |
| 3   | help-contact-form      | without-mcp | no    | no       | 1      | —                 | 0          | 5648   | $0.0027 |
| 3   | help-contact-form      | docs-mcp    | yes   | yes      | 0      | —                 | 9          | 31704  | $0.0039 |
| 3   | help-contact-form      | with-mcp    | yes   | yes      | 0      | yes               | 11         | 49006  | $0.0048 |

Reproduce: `pnpm eval` (needs `ANTHROPIC_API_KEY`). Source: `evals/results/latest.json`.
