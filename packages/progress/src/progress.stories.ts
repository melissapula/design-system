import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './progress.js';
import type { ProgressSize, ProgressVariant } from './progress.js';

interface Args {
    label: string;
    value: number;
    max: number;
    variant: ProgressVariant;
    size: ProgressSize;
    showValue: boolean;
}

const meta: Meta<Args> = {
    title: 'Components/Progress',
    component: 'mfp-progress',
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: ['brand', 'success', 'warning', 'error', 'info'],
        },
        size: { control: 'select', options: ['sm', 'md'] },
        value: { control: { type: 'number' } },
        max: { control: { type: 'number' } },
    },
    args: {
        label: 'Required chores',
        value: 3,
        max: 5,
        variant: 'brand',
        size: 'md',
        showValue: true,
    },
    render: (a) => html`
        <mfp-progress
            label=${a.label}
            value=${a.value}
            max=${a.max}
            variant=${a.variant}
            size=${a.size}
            ?show-value=${a.showValue}
        ></mfp-progress>
    `,
};

export default meta;

type Story = StoryObj<Args>;

export const Single: Story = {};
export const Small: Story = { args: { size: 'sm', showValue: false } };
export const OverMax: Story = { args: { label: 'Quest', value: 1200, max: 1000 } };

export const AllVariants: Story = {
    parameters: { controls: { disable: true } },
    render: () => html`
        <div style="display: grid; gap: 12px;">
            <mfp-progress label="Brand" value="60" show-value></mfp-progress>
            <mfp-progress label="Success" value="100" variant="success" show-value></mfp-progress>
            <mfp-progress label="Warning" value="45" variant="warning" show-value></mfp-progress>
            <mfp-progress label="Error" value="20" variant="error" show-value></mfp-progress>
            <mfp-progress label="Info" value="75" variant="info" show-value></mfp-progress>
        </div>
    `,
};

/** The caller supplies the colors (here, a dataviz palette) and the legend. */
export const Stacked: Story = {
    parameters: { controls: { disable: true } },
    render: () => html`
        <mfp-progress label="Guild quest" max="1000" show-value>
            <mfp-progress-segment label="Ana" value="300" color="#2563eb"></mfp-progress-segment>
            <mfp-progress-segment label="Ben" value="150" color="#db2777"></mfp-progress-segment>
            <mfp-progress-segment label="Cy" value="90" color="#16a34a"></mfp-progress-segment>
            <ul
                slot="legend"
                style="display: flex; gap: 12px; flex-wrap: wrap; margin: 0; padding: 0; list-style: none; font-size: 12px;"
            >
                <li><span style="color: #2563eb;">●</span> Ana 300</li>
                <li><span style="color: #db2777;">●</span> Ben 150</li>
                <li><span style="color: #16a34a;">●</span> Cy 90</li>
            </ul>
        </mfp-progress>
    `,
};

/** Segments summing past max are scaled to fill the track. */
export const StackedOverMax: Story = {
    parameters: { controls: { disable: true } },
    render: () => html`
        <mfp-progress label="Guild quest" max="1000" show-value>
            <mfp-progress-segment label="Ana" value="600" color="#2563eb"></mfp-progress-segment>
            <mfp-progress-segment label="Ben" value="900" color="#db2777"></mfp-progress-segment>
        </mfp-progress>
    `,
};
