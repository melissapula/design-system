---
'@mfp-design-system/tabs': patch
---

Fix keyboard selection, disabled tabs and tabs added later. Arrow keys, Home and End now fire `change`, like a click already did. Keyboard moves and the default selection skip disabled tabs. Tabs and panels added or removed after the first render get their roles and ids; if the selected tab is removed, the first enabled tab is selected so one tab stays in the Tab order. Also removes the Lit dev-mode warning about scheduling an update after an update completed.
