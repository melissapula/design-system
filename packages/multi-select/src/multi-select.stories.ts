import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './multi-select.js';
import type { MultiSelectSize } from './multi-select.js';

interface Args {
    label: string;
    size: MultiSelectSize;
    placeholder: string;
    value: string[];
    hint: string;
    error: string;
    disabled: boolean;
    required: boolean;
}

const meta: Meta<Args> = {
    title: 'Components/Multi Select',
    component: 'mfp-multi-select',
    argTypes: {
        label: { control: 'text' },
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        placeholder: { control: 'text' },
        value: { control: 'object' },
        hint: { control: 'text' },
        error: { control: 'text' },
        disabled: { control: 'boolean' },
        required: { control: 'boolean' },
    },
    args: {
        label: 'Frameworks',
        size: 'md',
        placeholder: 'Pick any…',
        value: [],
        hint: '',
        error: '',
        disabled: false,
        required: false,
    },
    render: (args) => html`
        <mfp-multi-select
            label=${args.label}
            size=${args.size}
            placeholder=${args.placeholder}
            .value=${args.value}
            hint=${args.hint}
            error=${args.error}
            ?disabled=${args.disabled}
            ?required=${args.required}
            style="max-width: 360px;"
        >
            <option value="lit">Lit</option>
            <option value="vue">Vue</option>
            <option value="angular">Angular</option>
            <option value="react">React</option>
            <option value="svelte">Svelte</option>
            <option value="solid" disabled>Solid (coming soon)</option>
        </mfp-multi-select>
    `,
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

export const Preselected: Story = {
    args: { value: ['lit', 'vue'] },
};

export const WithHint: Story = {
    args: { hint: 'Choose every framework you ship with.' },
};

export const WithError: Story = {
    args: { value: ['lit'], error: 'Pick at least two frameworks.' },
};

export const Required: Story = {
    args: { required: true },
};

export const Disabled: Story = {
    args: { value: ['react'], disabled: true },
};

export const Sizes: Story = {
    render: () => html`
        <div style="display: grid; gap: 16px; max-width: 360px;">
            ${(['sm', 'md', 'lg'] as const).map(
                (size) => html`
                    <mfp-multi-select label=${`Size ${size}`} size=${size} .value=${['lit']}>
                        <option value="lit">Lit</option>
                        <option value="vue">Vue</option>
                    </mfp-multi-select>
                `,
            )}
        </div>
    `,
};

export const InAForm: Story = {
    render: () => html`
        <form
            style="display: grid; gap: 16px; max-width: 360px;"
            @submit=${(e: SubmitEvent) => {
                e.preventDefault();
                const data = new FormData(e.target as HTMLFormElement);
                const out = (e.target as HTMLFormElement).querySelector('output')!;
                out.textContent = JSON.stringify(data.getAll('frameworks'));
            }}
        >
            <mfp-multi-select label="Frameworks" name="frameworks" required>
                <option value="lit" selected>Lit</option>
                <option value="vue">Vue</option>
                <option value="react">React</option>
            </mfp-multi-select>
            <button type="submit">Submit</button>
            <output></output>
        </form>
    `,
};
