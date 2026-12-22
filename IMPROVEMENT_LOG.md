# Improvement Log

- 2026-12-21: Kyzen CI made honest — contents:read, lockfile auto-repair removed; drift now fails visibly. Lesson: auto-repair in CI hides the exact failure it should surface.
- 2026-12-21: Kyzen executor pushed slopfix directly to main, broke JSX, auto-deployed, repaired minutes later. Lesson: autonomous writers need PR gates; see queue item 8.
- 2026-12-22: Portfolio state moved from scattered memory into versioned registry + queue in this repo. Lesson: state that survives sessions must live in git, not chat.
