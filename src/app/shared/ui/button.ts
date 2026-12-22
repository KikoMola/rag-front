import { Directive, computed, input } from '@angular/core';
import { NgpButton } from 'ng-primitives/button';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'ghost-danger';
export type ButtonSize = 'sm' | 'md' | 'icon' | 'icon-sm' | 'round';

const BASE =
    'inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap font-semibold select-none ' +
    'cursor-pointer transition-colors outline-none ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-tint ' +
    'data-[disabled]:opacity-45 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none';

const VARIANTS: Record<ButtonVariant, string> = {
    primary: 'bg-inverse-surface text-inverse-on-surface hover:bg-inverse-surface/85',
    secondary:
        'bg-surface-container-lowest text-on-surface border border-outline hover:border-on-surface-variant ' +
        'hover:bg-surface-container-low data-[press]:bg-surface-container',
    ghost: 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface data-[press]:bg-surface-container-high',
    danger: 'bg-error text-on-error hover:bg-error-hover',
    'ghost-danger': 'text-on-surface-variant hover:bg-error-container hover:text-on-error-container',
};

const SIZES: Record<ButtonSize, string> = {
    sm: 'h-8 px-3 text-[0.8125rem] rounded-md',
    md: 'h-10 px-4 text-[0.9375rem] rounded-lg',
    icon: 'size-10 rounded-lg',
    'icon-sm': 'size-8 rounded-md',
    round: 'size-10 rounded-full',
};

/**
 * Botón de la aplicación. Usa el comportamiento y la accesibilidad de `NgpButton`
 * y aplica una de las variantes visuales comunes.
 *
 * `<button appButton variant="secondary" size="sm">Cancelar</button>`
 */
@Directive({
    selector: '[appButton]',
    hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }],
    host: { '[class]': 'classes()', '[attr.data-variant]': 'variant()' },
})
export class AppButton {
    readonly variant = input<ButtonVariant>('primary');
    readonly size = input<ButtonSize>('md');

    protected readonly classes = computed(() => `${BASE} ${VARIANTS[this.variant()]} ${SIZES[this.size()]}`);
}
