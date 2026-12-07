---
'@mfp-design-system/footer': patch
---

Links nested inside a slotted wrapper, such as `<nav><a>…</a></nav>`, now take the footer's text color instead of the browser's default blue (1.6-2.3:1 on the brand and dark footers). `::slotted()` only reaches direct children, so the footer adds one rule, `:where(mfp-footer) a { color: inherit; }`, to the document or shadow root it is in. Its specificity matches a bare `a`, so a class on a link still wins.
