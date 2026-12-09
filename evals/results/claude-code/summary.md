# Claude Code with the Atlas server, with and without the validate hook

claude-haiku-5-5 (effort medium) in 2.1.332 (Claude Code), Atlas v0.4.0, 20 screens × 3 runs, prompt c2aef0d8, $0.986 in total. Numbers are over every session; ± is the standard deviation between runs.

| Metric                                        | MCP only   | MCP + hook |
| --------------------------------------------- | ---------- | ---------- |
| Sessions                                      | 60         | 60         |
| Shipped file never checked by validate_screen | 3.3% ± 5.8 | 6.7% ± 2.9 |
| No validate_screen call at all                | 0%         | 0%         |
| Shipped file checked by nothing               | 3.3% ± 5.8 | 0% ± 0     |
| Hook sent issues back at least once           | —          | 5%         |
| Stopped with the hook still reporting issues  | —          | 0%         |
| Valid screens (0 issues and rendered)         | 100% ± 0   | 100% ± 0   |
| Issues per screen                             | 0          | 0          |
| validate_screen calls per session             | 1.03       | 1.05       |
| Turns per session                             | 11.7       | 12.4       |
| Cost per session                              | $0.0080    | $0.0084    |
