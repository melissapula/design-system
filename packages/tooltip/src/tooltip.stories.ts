import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './tooltip.js';
import '@mfp-design-system/button';
import '@mfp-design-system/icon-button';
import type { TooltipPlacement } from './tooltip.js';

/**
 * Centers the trigger with room on every side, so a bubble on any placement
 * stays inside the canvas. Left and right need the most: the bubble can be
 * up to its 240px max-width beside the trigger.
 */
const CENTERED_STAGE =
    'display: flex; justify-content: center; align-items: center; min-height: 200px; padding: 80px 260px; box-sizing: border-box;';

interface Args {
    content: string;
    placement: TooltipPlacement;
}

const meta: Meta<Args> = {
    title: 'Components/Tooltip',
    component: 'mfp-tooltip',
    argTypes: { placement: { control: 'select', options: ['top', 'bottom', 'left', 'right'] } },
    args: { content: 'Save your changes', placement: 'top' },
    render: (a) => html`
        <div style=${CENTERED_STAGE}>
            <mfp-tooltip content=${a.content} placement=${a.placement}>
                <mfp-button variant="secondary">Hover or focus me</mfp-button>
            </mfp-tooltip>
        </div>
    `,
};

export default meta;

type Story = StoryObj<Args>;

export const Top: Story = {};
export const Bottom: Story = { args: { placement: 'bottom' } };
export const Left: Story = { args: { placement: 'left' } };
export const Right: Story = { args: { placement: 'right' } };

export const ShortLabel: Story = {
    parameters: { controls: { disable: true } },
    render: () => html`
        <div
            style="padding: 60px 24px; display: flex; flex-wrap: wrap; gap: 60px; align-items: flex-end;"
        >
            <mfp-tooltip content="Save">
                <mfp-button variant="secondary">Save (default min-width)</mfp-button>
            </mfp-tooltip>
            <mfp-tooltip content="Save" min-width="0">
                <mfp-button variant="secondary">Save (no min)</mfp-button>
            </mfp-tooltip>
        </div>
    `,
};

export const CustomWidth: Story = {
    parameters: { controls: { disable: true } },
    render: () => html`
        <div
            style="padding: 60px 24px; display: flex; flex-wrap: wrap; gap: 60px; align-items: flex-end;"
        >
            <mfp-tooltip content="Default 240px max-width. Lorem ipsum dolor sit amet consectetur.">
                <mfp-button variant="secondary">Default</mfp-button>
            </mfp-tooltip>
            <mfp-tooltip
                max-width="120"
                content="Narrow 120px. Lorem ipsum dolor sit amet consectetur adipiscing elit."
            >
                <mfp-button variant="secondary">Narrow (120)</mfp-button>
            </mfp-tooltip>
            <mfp-tooltip
                max-width="400"
                content="Wide 400px. Lorem ipsum dolor sit amet consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
            >
                <mfp-button variant="secondary">Wide (400)</mfp-button>
            </mfp-tooltip>
            <mfp-tooltip
                max-width="20rem"
                content="String unit (20rem). Lorem ipsum dolor sit amet consectetur adipiscing elit."
            >
                <mfp-button variant="secondary">String (20rem)</mfp-button>
            </mfp-tooltip>
        </div>
    `,
};

export const OnIconButton: Story = {
    parameters: { controls: { disable: true } },
    render: () => html`
        <p style="margin: 0 0 12px; color: var(--color-text-muted); font-size: 14px;">
            Icon-only buttons need an accessible label (the <code>label</code> attribute on
            <code>mfp-icon-button</code> sets <code>aria-label</code>). A tooltip with the same text
            also gives sighted users a hover/focus hint of what the icon does — the canonical a11y
            pattern for icon toolbars.
        </p>
        <div
            style="display: flex; gap: 8px; padding: 32px 24px; background: var(--color-background-subtle); border-radius: 8px; width: max-content;"
        >
            <mfp-tooltip content="Bold (Ctrl+B)">
                <mfp-icon-button label="Bold">
                    <strong>B</strong>
                </mfp-icon-button>
            </mfp-tooltip>
            <mfp-tooltip content="Italic (Ctrl+I)">
                <mfp-icon-button label="Italic">
                    <em>I</em>
                </mfp-icon-button>
            </mfp-tooltip>
            <mfp-tooltip content="Underline (Ctrl+U)">
                <mfp-icon-button label="Underline">
                    <span style="text-decoration: underline;">U</span>
                </mfp-icon-button>
            </mfp-tooltip>
            <mfp-tooltip content="Strikethrough">
                <mfp-icon-button label="Strikethrough">
                    <span style="text-decoration: line-through;">S</span>
                </mfp-icon-button>
            </mfp-tooltip>
            <mfp-tooltip content="Delete selection" placement="bottom">
                <mfp-icon-button label="Delete" variant="danger">
                    <span aria-hidden="true">🗑</span>
                </mfp-icon-button>
            </mfp-tooltip>
        </div>
    `,
};

export const Placements: Story = {
    parameters: { controls: { disable: true } },
    render: () => html`
        <div style="${CENTERED_STAGE} gap: 48px; flex-wrap: wrap;">
            ${(['top', 'bottom', 'left', 'right'] as const).map(
                (p) => html`
                    <mfp-tooltip content="placement=${p}" placement=${p}>
                        <mfp-button variant="secondary">${p}</mfp-button>
                    </mfp-tooltip>
                `,
            )}
        </div>
    `,
};
