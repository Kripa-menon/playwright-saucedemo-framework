# Benchmark results

- Date: 2026-11-15
- Machine: Intel(R) Core(TM) i3-6006U CPU @ 2.00GHz, 4 logical cores, win32
- Runs per scenario: 3 (median reported)
- Browser: Chromium only; screenshots, video and traces off

| Scenario                                           | Median (s) | Fastest (s) | Slowest (s) | vs serial  |
| -------------------------------------------------- | ---------- | ----------- | ----------- | ---------- |
| Serial (1 worker), UI login in every test          | 32.1       | 28.2        | 35.7        | 0% faster  |
| Parallel (default workers), UI login in every test | 20.3       | 17.5        | 21.0        | 37% faster |
| Parallel + storage state (log in once)             | 19.6       | 19.3        | 19.7        | 39% faster |
