import type {ButtonView} from '../Button';

import type {TOAST_THEMES} from './constants';

export type ToasterArgs = {
    className?: string;
    mobile?: boolean;
};

export type ToastTheme = (typeof TOAST_THEMES)[number];

export type ToastAction = {
    onClick: VoidFunction;
    label: string;
    view?: ButtonView;
    removeAfterClick?: boolean;
};

type ToastFooterProps =
    | {
          /** @deprecated Use renderFooter instead. */
          actions?: (() => React.ReactElement) | ToastAction[];
          renderFooter?: never;
      }
    | {
          actions?: never;
          renderFooter:
              | ToastAction[]
              | ((props: {
                    renderActions: (actions: ToastAction[]) => React.ReactElement | null;
                }) => React.ReactNode);
      };

export type ToastProps = ToastFooterProps & {
    name: string;
    title?: string;
    className?: string;
    autoHiding?: number | false;
    content?: React.ReactNode;
    theme?: ToastTheme;
    isClosable?: boolean;

    onClose?: () => void;

    /** Function. Use for toast icon customization. By default type-based behavior is used */
    renderIcon?: (toastProps: ToastProps) => React.ReactNode;
};

export type InternalToastProps = ToastProps & {
    addedAt?: number;
    ref?: React.RefObject<HTMLDivElement | null>;
};

export interface ToasterContextMethods {
    add(toast: ToastProps): void;
    remove(toastName: ToastProps['name']): void;
    removeAll(): void;
    update(toastName: ToastProps['name'], override: Partial<ToastProps>): void;
    has(toastName: ToastProps['name']): boolean;
}

export interface ToasterPublicMethods extends ToasterContextMethods {}

/**
 * Toaster implementation for usage in `<Toaster.Provider/>`
 */
export interface ToasterImplementation extends ToasterContextMethods {
    subscribe(callback: (toasts: InternalToastProps[]) => void): VoidFunction;
}
