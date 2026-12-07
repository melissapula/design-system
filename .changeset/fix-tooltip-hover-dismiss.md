---
'@mfp-design-system/tooltip': patch
---

Make the tooltip dismissible and hoverable (WCAG 1.4.13). While it's visible, Escape hides it wherever focus is, so a tooltip opened by hovering can be dismissed without moving focus. That Escape press is consumed, so a dialog the tooltip sits in stays open until the next Escape. The pointer can now move from the trigger onto the bubble without the bubble disappearing: it hides 150ms after the pointer leaves both.
