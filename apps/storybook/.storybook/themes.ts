/**
 * Every color theme in @mfp-design-system/tokens, in the order the Theme
 * toolbar and Themes / Showcase list them. `name` is the file in
 * packages/tokens/src/themes; preview.ts throws at startup if one is missing.
 */
export const THEMES = [
    { name: 'blue', label: 'Blue — default' },
    { name: 'terracotta', label: 'Terracotta' },
    { name: 'orange', label: 'Orange' },
    { name: 'sand', label: 'Sand' },
    { name: 'navy', label: 'Navy' },
    { name: 'emerald', label: 'Emerald' },
    { name: 'badger', label: 'Badger' },
    { name: 'raven', label: 'Raven' },
    { name: 'lion', label: 'Lion' },
    { name: 'serpent', label: 'Serpent' },
    { name: 'swamp-sage', label: 'Swamp Sage' },
    { name: 'obsidian', label: 'Obsidian' },
    { name: 'fulcrum', label: 'Fulcrum' },
    { name: 'bandolier', label: 'Bandolier' },
    { name: 'astro', label: 'Astro' },
    { name: 'sphere', label: 'Sphere' },
    { name: 'protocol', label: 'Protocol' },
    { name: 'amethyst', label: 'Amethyst' },
    { name: 'bounty', label: 'Bounty' },
    { name: 'forge', label: 'Forge' },
    { name: 'twin-suns', label: 'Twin Suns' },
    { name: 'onyx-gold', label: 'Onyx Gold' },
    { name: 'scarlet-gold', label: 'Scarlet Gold' },
    { name: 'midnight-gold', label: 'Midnight Gold' },
    { name: 'ultramarine', label: 'Ultramarine' },
    { name: 'graphite', label: 'Graphite' },
    { name: 'crimson-blue', label: 'Crimson Blue' },
] as const;
