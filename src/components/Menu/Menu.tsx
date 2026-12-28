'use client';
import * as React from 'react';

import {
    Composite,
    CompositeItem,
    FloatingList,
    flip,
    offset,
    safePolygon,
    shift,
    useClick,
    useDismiss,
    useFloatingParentNodeId,
    useFloatingRootContext,
    useFloatingTree,
    useHover,
    useInteractions,
    useListNavigation,
    useRole,
} from '@floating-ui/react';
import type {OpenChangeReason, VirtualElement} from '@floating-ui/react';

import {useControlledState, useForkRef} from '../../hooks';
import {Popup} from '../Popup';
import {useDirection} from '../theme';
import {useDefaultProps} from '../theme/useDefaultProps';
import {block} from '../utils/cn';
import {getElementRef} from '../utils/getElementRef';

import {MenuContext} from './MenuContext';
import {MenuDivider} from './MenuDivider';
import {MenuItem} from './MenuItem';
import {MenuTrigger} from './MenuTrigger';
import type {MenuProps} from './types';
import {isComponentType} from './utils';

import './Menu.scss';

const b = block('menu');

function isKeyboardOpen(event?: Event, reason?: OpenChangeReason) {
    if (reason === 'list-navigation') {
        return true;
    }

    // Enter/Space on a menu item: a key event (Space opens non-buttons on keyup) or a click without pointer details
    return (
        reason === 'click' &&
        (event instanceof KeyboardEvent || (event instanceof MouseEvent && event.detail === 0))
    );
}

// The component is needed to run submenu logic hooks.
// We get <nodeId> of the Popup using "useFloatingParentNodeId" here
// and <parentId> from using "useFloatingParentNodeId" outside the Popup.
function MenuPopupContent({
    open,
    onRequestClose,
    isNested,
    children,
    className,
    style,
    qa,
}: Pick<MenuProps, 'children' | 'className' | 'style' | 'qa'> & {
    open: boolean;
    onRequestClose: () => void;
    isNested: boolean;
}) {
    const tree = useFloatingTree();
    const nodeId = useFloatingParentNodeId();
    const parentId = React.useContext(MenuContext)?.floatingParentId;

    React.useEffect(() => {
        if (!tree) return;

        function handleTreeClick() {
            // Closing only the root Menu so the closing animation runs once for all menus due to shared portal container
            if (!isNested) {
                onRequestClose();
            }
        }

        function handleSubMenuOpen(event: {nodeId: string; parentId: string}) {
            // Closing on sibling submenu open
            if (event.nodeId !== nodeId && event.parentId === parentId) {
                onRequestClose();
            }
        }

        tree.events.on('click', handleTreeClick);
        tree.events.on('menuopen', handleSubMenuOpen);

        return () => {
            tree.events.off('click', handleTreeClick);
            tree.events.off('menuopen', handleSubMenuOpen);
        };
    }, [onRequestClose, tree, nodeId, parentId, isNested]);

    React.useEffect(() => {
        if (open && tree) {
            tree.events.emit('menuopen', {parentId, nodeId});
        }
    }, [open, tree, nodeId, parentId]);

    return (
        <div className={b(null, className)} style={style} data-qa={qa}>
            {children}
        </div>
    );
}

export function Menu(rawProps: MenuProps) {
    const {
        trigger,
        inline = false,
        defaultOpen,
        open,
        onOpenChange,
        placement = 'bottom-start',
        disabled,
        children,
        size = 'm',
        className,
        style,
        qa,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledby,
        'aria-describedby': ariaDescribedby,
    } = useDefaultProps('Menu', rawProps);
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);
    const [floatingElement, setFloatingElement] = React.useState<HTMLDivElement | null>(null);
    const [isOpen, setIsOpen] = useControlledState(open, defaultOpen ?? false, onOpenChange);
    // A submenu opened from the keyboard closes alone on Escape; opened by mouse, Escape closes the whole menu
    const [isOpenedByKeyboard, setIsOpenedByKeyboard] = React.useState(false);
    const handleOpenChange = React.useCallback(
        (nextOpen: boolean, event?: Event, reason?: OpenChangeReason) => {
            setIsOpenedByKeyboard(nextOpen && isKeyboardOpen(event, reason));
            setIsOpen(nextOpen, event, reason);
        },
        [setIsOpen],
    );
    const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
    // Inline mode: the item that keyboard navigation starts from. Unlike `activeIndex`,
    // it is not cleared when the pointer leaves an item, because focus stays on that item.
    const [navigationIndex, setNavigationIndex] = React.useState(0);
    const handleInlineNavigate = React.useCallback((index: number) => {
        setActiveIndex(index);
        setNavigationIndex(index);
    }, []);

    const isRTL = useDirection() === 'rtl';

    const itemsRef = React.useRef<Array<HTMLElement | null>>([]);
    const parentMenu = React.useContext(MenuContext);

    const floatingParentId = useFloatingParentNodeId();
    const isNested = Boolean(parentMenu);

    const floatingContext = useFloatingRootContext({
        open: isOpen && !disabled,
        onOpenChange: handleOpenChange,
        elements: {
            reference: anchorElement,
            floating: floatingElement,
        },
    });
    const hover = useHover(floatingContext, {
        enabled: isNested,
        delay: {open: 100},
        handleClose: safePolygon({blockPointerEvents: true}),
    });
    const click = useClick(floatingContext, {
        toggle: !isNested,
        ignoreMouse: isNested,
    });
    // A hover-opened submenu lets Escape bubble, so a keyboard-opened parent submenu still closes
    const dismiss = useDismiss(floatingContext, {
        escapeKey: !isNested || isOpenedByKeyboard,
        outsidePress: !isNested,
        bubbles: isNested && !isOpenedByKeyboard ? {escapeKey: true} : undefined,
    });
    const menuRole = useRole(floatingContext, {role: 'menu'});
    // Floating UI makes the trigger a `menuitem` inside any floating parent (Modal, Popup, Drawer),
    // but only a submenu's trigger is one.
    const role = React.useMemo(() => {
        if (isNested || !menuRole.reference) {
            return menuRole;
        }

        const reference = {...menuRole.reference};
        delete reference.role;

        return {...menuRole, reference};
    }, [isNested, menuRole]);
    const listNavigation = useListNavigation(floatingContext, {
        listRef: itemsRef,
        activeIndex,
        nested: isNested,
        onNavigate: setActiveIndex,
        rtl: isRTL,
    });
    const detectOverflowOptions = {
        padding: 4,
    };
    const middlewares = [
        offset({mainAxis: isNested ? 3 : 4, alignmentAxis: isNested ? -4 : 0}),
        flip({...detectOverflowOptions}),
        shift({...detectOverflowOptions}),
    ];
    const interactions = [hover, click, dismiss, role, listNavigation];
    const labelingProps = {
        ...(ariaLabel === undefined ? {} : {'aria-label': ariaLabel}),
        ...(ariaLabel === undefined && ariaLabelledby === undefined
            ? {}
            : {'aria-labelledby': ariaLabelledby}),
        ...(ariaDescribedby === undefined ? {} : {'aria-describedby': ariaDescribedby}),
    };
    const {getReferenceProps, getItemProps} = useInteractions(interactions);

    const anchorRef = useForkRef(
        setAnchorElement,
        React.isValidElement(trigger) ? getElementRef(trigger) : undefined,
    );
    const anchorProps = React.isValidElement<any>(trigger)
        ? getReferenceProps(trigger.props as React.HTMLProps<HTMLElement>)
        : getReferenceProps();
    const anchorNode = React.isValidElement<any>(trigger)
        ? React.cloneElement(trigger as React.ReactElement<React.HTMLProps<HTMLElement>>, {
              ...anchorProps,
              ref: anchorRef,
          })
        : typeof trigger === 'function'
          ? trigger(anchorProps, anchorRef)
          : null;

    const handleInlineBlur = React.useCallback((event: React.FocusEvent<HTMLElement>) => {
        // Clear the highlight when focus leaves the menu
        if (!event.currentTarget.contains(event.relatedTarget)) {
            setActiveIndex(null);
        }
    }, []);

    // Composite handles only arrow keys, so Home/End are handled here
    const handleInlineKeyDown = React.useCallback((event: React.KeyboardEvent<HTMLElement>) => {
        if (event.key !== 'Home' && event.key !== 'End') {
            return;
        }

        const items = [
            ...event.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]'),
        ].filter(
            (item) =>
                !item.hasAttribute('disabled') && item.getAttribute('aria-disabled') !== 'true',
        );
        const item = event.key === 'Home' ? items[0] : items[items.length - 1];

        if (item) {
            event.preventDefault();
            item.focus();
        }
    }, []);

    const handleContentRequestClose = React.useCallback(() => {
        setIsOpen(false);
    }, [setIsOpen]);

    const getItemPropsInline = React.useCallback(
        (userProps?: React.HTMLAttributes<HTMLElement>) => {
            const handleItemPointerEnter = (event: React.PointerEvent<HTMLElement>) => {
                userProps?.onPointerEnter?.(event);

                const element = event.currentTarget;
                const index = [
                    ...(element.closest('[role="menu"]')?.querySelectorAll('[role^="menuitem"]') ??
                        []),
                ].indexOf(element);

                if (
                    !(element as HTMLButtonElement).disabled &&
                    !element.ariaDisabled &&
                    index >= 0
                ) {
                    element.focus();
                    setActiveIndex(index);
                    setNavigationIndex(index);
                } else {
                    setActiveIndex(null);
                }
            };

            const handleItemPointerLeave = (event: React.PointerEvent<HTMLElement>) => {
                userProps?.onPointerLeave?.(event);
                setActiveIndex(null);
            };

            return {
                // Clear attribute set by Floating UI Composite (we don't use it)
                'data-active': undefined,
                ...userProps,
                onPointerEnter: handleItemPointerEnter,
                onPointerLeave: handleItemPointerLeave,
            };
        },
        [],
    );

    const contextValue = React.useMemo(
        () => ({
            inline: parentMenu?.inline ?? inline,
            size: parentMenu?.size ?? size,
            activeIndex,
            floatingParentId: floatingParentId,
            getItemProps: inline ? getItemPropsInline : getItemProps,
        }),
        [parentMenu, inline, size, activeIndex, floatingParentId, getItemPropsInline, getItemProps],
    );

    React.useEffect(() => {
        if (!anchorNode) {
            if (trigger) {
                floatingContext.refs.setPositionReference(trigger as VirtualElement);
                setIsOpen(true);
            } else {
                setIsOpen(false);
            }
        }
    }, [trigger]);

    if (inline) {
        const preparedChildren = React.Children.toArray(children).map((child, index) => {
            if (!isComponentType<Record<string, unknown>>(child, 'Menu.Item')) {
                return child;
            }

            return (
                <CompositeItem
                    key={index}
                    render={(props) => React.cloneElement(child, {...child.props, ...props})}
                />
            );
        });

        return (
            <MenuContext.Provider value={contextValue}>
                <Composite
                    render={
                        <div
                            role="menu"
                            aria-label={ariaLabel}
                            aria-labelledby={ariaLabelledby}
                            aria-describedby={ariaDescribedby}
                            className={b(null, className)}
                            style={style}
                            data-qa={qa}
                            onBlur={handleInlineBlur}
                        />
                    }
                    orientation="vertical"
                    loop={false}
                    rtl={isRTL}
                    activeIndex={navigationIndex}
                    onNavigate={handleInlineNavigate}
                    onKeyDown={handleInlineKeyDown}
                >
                    {preparedChildren}
                </Composite>
            </MenuContext.Provider>
        );
    }

    return (
        <React.Fragment>
            {anchorNode}
            <Popup
                open={floatingContext.open}
                placement={isNested ? `${isRTL ? 'left' : 'right'}-start` : placement}
                disablePortal={isNested}
                disableEscapeKeyDown={isNested}
                disableOutsideClick={isNested}
                floatingContext={floatingContext}
                floatingRef={setFloatingElement}
                floatingMiddlewares={middlewares}
                floatingInteractions={[...interactions, {floating: labelingProps}]}
            >
                <MenuContext.Provider value={contextValue}>
                    <FloatingList elementsRef={itemsRef}>
                        <MenuPopupContent
                            open={isOpen}
                            onRequestClose={handleContentRequestClose}
                            isNested={isNested}
                            className={className}
                            style={style}
                            qa={qa}
                        >
                            {children}
                        </MenuPopupContent>
                    </FloatingList>
                </MenuContext.Provider>
            </Popup>
        </React.Fragment>
    );
}

Menu.displayName = 'Menu';

Menu.Trigger = MenuTrigger;
Menu.Item = MenuItem;
Menu.Divider = MenuDivider;
