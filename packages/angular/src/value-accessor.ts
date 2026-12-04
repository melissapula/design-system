import { Directive, ElementRef, inject } from '@angular/core';
import type { ControlValueAccessor } from '@angular/forms';

/** The element shape every mfp form control shares. */
interface DisableableElement extends HTMLElement {
    disabled: boolean;
}

/**
 * Shared ControlValueAccessor plumbing for the mfp form-control wrappers.
 *
 * Subclasses decide how a model value is written to the element and which
 * DOM event carries a new value back. This base handles the rest: the
 * registered callbacks, disabled state, and touched-on-blur.
 *
 * Values are read from the element (`el.value`, `el.checked`) rather than from
 * `event.detail`, so a component that emits the same event more than once per
 * interaction still reports one correct value.
 */
@Directive({
    host: { '(focusout)': 'handleBlur()' },
})
export abstract class MfpValueAccessor<
    TElement extends DisableableElement,
    TValue,
> implements ControlValueAccessor {
    protected readonly el: TElement = inject<ElementRef<TElement>>(ElementRef).nativeElement;

    protected onChange: (value: TValue) => void = () => {};
    private onTouched: () => void = () => {};

    abstract writeValue(value: TValue | null | undefined): void;

    registerOnChange(fn: (value: TValue) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.el.disabled = isDisabled;
    }

    /** Focus leaving the component's shadow tree marks the control touched. */
    handleBlur(): void {
        this.onTouched();
    }
}
