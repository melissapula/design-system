---
'@mfp-design-system/tokens': major
---

Darken the brand colors in the `orange`, `emerald` and `terracotta` themes so text on them meets the WCAG AA 4.5:1 minimum. Before, the label on a primary button was 2.8:1 in `orange`, 3.4:1 in `emerald` and 3.9:1 in `terracotta`.

- `orange`: primary `#f97316` to `#c2410c` (orange-700), hover `#ea580c` to `#9a3412`, emphasis `#c2410c` to `#7c2d12`.
- `emerald`: primary `#1d9e75` to `#177e5d`, hover `#177e5d` to `#125f46`, emphasis `#125f46` to `#0d4634`.
- `terracotta`: primary `#c4622a` to `#a3501f`, hover `#a3501f` to `#87421a`, emphasis `#8b6914` to `#7a5c12` (the brand badge was 4.2:1).

Apps on these themes will see a visibly darker accent on primary buttons, focus rings, selected states and brand nav bars. This release is tokens 1.0.0: from here on, renaming or removing a token name needs a major.
