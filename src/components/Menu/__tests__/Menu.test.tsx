import {Gear} from '@gravity-ui/icons';
import userEvent from '@testing-library/user-event';

import {act, getAllByRole, render, screen, waitFor} from '../../../../test-utils/utils';
import {Icon} from '../../Icon';
import {Modal} from '../../Modal';
import {Popup} from '../../Popup';
import {DefaultPropsProvider} from '../../theme';
import {Menu} from '../Menu';
import type {MenuSize} from '../types';

const TRIGGER_QA = 'trigger';
const MENU_QA = 'menu';
const SUBMENU_QA = 'submenu';

function SimpleMenu() {
    return (
        <Menu trigger={<Menu.Trigger qa={TRIGGER_QA} />} qa={MENU_QA}>
            <Menu.Item>Item 1</Menu.Item>
            <Menu.Item>Item 2</Menu.Item>
            <Menu.Item>Item 3</Menu.Item>
        </Menu>
    );
}

function ComplexMenu() {
    return (
        <Menu trigger={<Menu.Trigger qa={TRIGGER_QA} />} qa={MENU_QA}>
            <Menu.Item>Item 1</Menu.Item>
            <Menu.Item>Item 2</Menu.Item>
            <Menu.Item>
                Item 3
                <Menu qa={SUBMENU_QA}>
                    <Menu.Item>Item 4</Menu.Item>
                    <Menu.Item>Item 4</Menu.Item>
                </Menu>
            </Menu.Item>
        </Menu>
    );
}

function LinkSubmenuMenu() {
    return (
        <Menu trigger={<Menu.Trigger qa={TRIGGER_QA} />} qa={MENU_QA}>
            <Menu.Item>Item 1</Menu.Item>
            <Menu.Item>Item 2</Menu.Item>
            <Menu.Item href="#item-3">
                Item 3
                <Menu qa={SUBMENU_QA}>
                    <Menu.Item>Item 4</Menu.Item>
                    <Menu.Item>Item 4</Menu.Item>
                </Menu>
            </Menu.Item>
        </Menu>
    );
}

const NESTED_SUBMENU_QA = 'nested-submenu';

function ThreeLevelMenu() {
    return (
        <Menu trigger={<Menu.Trigger qa={TRIGGER_QA} />} qa={MENU_QA}>
            <Menu.Item>Item 1</Menu.Item>
            <Menu.Item>
                Item 2
                <Menu qa={SUBMENU_QA}>
                    <Menu.Item>Item 3</Menu.Item>
                    <Menu.Item>
                        Item 4
                        <Menu qa={NESTED_SUBMENU_QA}>
                            <Menu.Item>Item 5</Menu.Item>
                        </Menu>
                    </Menu.Item>
                </Menu>
            </Menu.Item>
        </Menu>
    );
}

const MENU_ICON_QA = 'menu-icon';

const menuIconSizes: Array<[MenuSize, number]> = [
    ['s', 14],
    ['m', 16],
    ['l', 16],
    ['xl', 20],
];

describe('Menu', () => {
    test('should use default props and let explicit props override them', () => {
        render(
            <DefaultPropsProvider
                defaultProps={{
                    Menu: {size: 'xl', className: 'default-menu'},
                    MenuItem: {theme: 'danger', disabled: true, selected: true},
                    MenuTrigger: {size: 's', view: 'action'},
                }}
            >
                <Menu inline size="s" qa={MENU_QA}>
                    <Menu.Item disabled={false}>Item</Menu.Item>
                </Menu>
                <Menu.Trigger view="normal" qa={TRIGGER_QA} />
            </DefaultPropsProvider>,
        );

        const item = screen.getByRole('menuitemcheckbox');
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(screen.getByTestId(MENU_QA)).toHaveClass('default-menu');
        expect(item).toHaveClass('g-menu-item_size_s', 'g-menu-item_theme_danger');
        expect(item).toHaveAttribute('aria-checked', 'true');
        expect(item).not.toBeDisabled();
        expect(trigger).toHaveClass('g-button_size_s', 'g-button_view_normal');
    });

    test.each(menuIconSizes)(
        'should set item icon size according to the "%s" menu size',
        (size, expectedSize) => {
            render(
                <Menu inline size={size}>
                    <Menu.Item icon={<Icon data={Gear} qa={MENU_ICON_QA} />}>Item</Menu.Item>
                </Menu>,
            );

            expect(screen.getByTestId(MENU_ICON_QA)).toHaveAttribute('width', String(expectedSize));
            expect(screen.getByTestId(MENU_ICON_QA)).toHaveAttribute(
                'height',
                String(expectedSize),
            );
        },
    );

    test('should update item icon size when menu size changes', () => {
        const {rerender} = render(
            <Menu inline size="s">
                <Menu.Item icon={<Icon data={Gear} qa={MENU_ICON_QA} />}>Item</Menu.Item>
            </Menu>,
        );

        rerender(
            <Menu inline size="xl">
                <Menu.Item icon={<Icon data={Gear} qa={MENU_ICON_QA} />}>Item</Menu.Item>
            </Menu>,
        );

        expect(screen.getByTestId(MENU_ICON_QA)).toHaveAttribute('width', '20');
        expect(screen.getByTestId(MENU_ICON_QA)).toHaveAttribute('height', '20');
    });

    test('should preserve explicitly specified item icon dimensions', () => {
        render(
            <Menu inline size="xl">
                <Menu.Item icon={<Icon data={Gear} size={24} qa="sized-icon" />}>Size</Menu.Item>
                <Menu.Item icon={<Icon data={Gear} width={24} qa="wide-icon" />}>Width</Menu.Item>
                <Menu.Item icon={<Icon data={Gear} height={24} qa="tall-icon" />}>Height</Menu.Item>
            </Menu>,
        );

        expect(screen.getByTestId('sized-icon')).toHaveAttribute('width', '24');
        expect(screen.getByTestId('sized-icon')).toHaveAttribute('height', '24');
        expect(screen.getByTestId('wide-icon')).toHaveAttribute('width', '24');
        expect(screen.getByTestId('wide-icon')).toHaveAttribute('height', '20');
        expect(screen.getByTestId('tall-icon')).toHaveAttribute('width', '20');
        expect(screen.getByTestId('tall-icon')).toHaveAttribute('height', '24');
    });

    test('should set missing dimensions of an svg item icon', () => {
        render(
            <Menu inline size="xl">
                <Menu.Item icon={<svg data-qa={MENU_ICON_QA} width={24} />}>Item</Menu.Item>
            </Menu>,
        );

        expect(screen.getByTestId(MENU_ICON_QA)).toHaveAttribute('width', '24');
        expect(screen.getByTestId(MENU_ICON_QA)).toHaveAttribute('height', '20');
    });

    test('should not pass icon size to a different component with Icon displayName', () => {
        const CustomIcon = ({size = 'custom'}: {size?: string}) => (
            <svg data-qa={MENU_ICON_QA} data-size={size} />
        );
        CustomIcon.displayName = 'Icon';

        render(
            <Menu inline size="xl">
                <Menu.Item icon={<CustomIcon />}>Item</Menu.Item>
            </Menu>,
        );

        expect(screen.getByTestId(MENU_ICON_QA)).toHaveAttribute('data-size', 'custom');
    });

    test('should set the built-in submenu arrow size according to the menu size', async () => {
        render(
            <Menu trigger={<Menu.Trigger qa={TRIGGER_QA} />} size="xl">
                <Menu.Item>
                    Item
                    <Menu>
                        <Menu.Item>Subitem</Menu.Item>
                    </Menu>
                </Menu.Item>
            </Menu>,
        );
        const user = userEvent.setup();

        await user.click(screen.getByTestId(TRIGGER_QA));

        // eslint-disable-next-line testing-library/no-node-access
        const arrow = screen.getByRole('menuitem').querySelector('.g-menu-item__arrow svg');
        expect(arrow).toHaveAttribute('width', '20');
        expect(arrow).toHaveAttribute('height', '20');
    });

    test('labels inline and popup menus', async () => {
        const user = userEvent.setup();
        render(
            <div>
                <Menu inline aria-label="Inline actions">
                    <Menu.Item>Inline item</Menu.Item>
                </Menu>
                <Menu trigger={<Menu.Trigger qa={TRIGGER_QA} />} aria-label="Popup actions">
                    <Menu.Item>Popup item</Menu.Item>
                </Menu>
            </div>,
        );

        expect(screen.getByRole('menu', {name: 'Inline actions'})).toBeVisible();
        await user.click(screen.getByTestId(TRIGGER_QA));
        expect(screen.getByRole('menu', {name: 'Popup actions'})).toBeVisible();
    });

    test('uses menu item checkbox semantics for selected items', () => {
        render(
            <Menu inline>
                <Menu.Item selected>Selected item</Menu.Item>
            </Menu>,
        );

        expect(screen.getByRole('menuitemcheckbox', {name: 'Selected item'})).toHaveAttribute(
            'aria-checked',
            'true',
        );
    });

    test('should render default trigger', () => {
        render(<SimpleMenu />);
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(trigger).toBeVisible();
    });

    test('should open menu by click', async () => {
        render(<SimpleMenu />);
        const user = userEvent.setup();
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();

        await user.click(trigger);
        await waitFor(() => {
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
        });
    });

    test.each(['{Space}', '{Enter}', '{ArrowDown}', '{ArrowUp}'])(
        'should open menu by keyboard %s',
        async (key) => {
            render(<SimpleMenu />);
            const user = userEvent.setup();
            const trigger = screen.getByTestId(TRIGGER_QA);

            expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();

            trigger.focus();
            await user.keyboard(key === '{Space}' ? ' ' : key);
            await waitFor(() => {
                expect(screen.getByTestId(MENU_QA)).toBeVisible();
            });

            const items = screen.getAllByRole('menuitem');

            if (key === '{ArrowUp}') {
                expect(items[items.length - 1]).toHaveClass(/active/);
            } else {
                expect(items[0]).toHaveClass(/active/);
            }
        },
    );

    test('should close menu by selecting an item', async () => {
        render(<SimpleMenu />);
        const user = userEvent.setup();
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();

        await user.click(trigger);
        await waitFor(() => {
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
        });

        const items = screen.getAllByRole('menuitem');

        await user.click(items[1]);
        await waitFor(() => {
            expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();
        });
    });

    test.each([
        ['Popup', Popup],
        ['Modal', Modal],
    ])('should not give the trigger the menuitem role inside %s', (_name, Container) => {
        render(
            <Container open>
                <SimpleMenu />
            </Container>,
        );
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(trigger).not.toHaveAttribute('role', 'menuitem');
    });

    test('should close menu by selecting an item inside Popup', async () => {
        render(
            <Popup open>
                <SimpleMenu />
            </Popup>,
        );
        const user = userEvent.setup();
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();

        await user.click(trigger);
        await waitFor(() => {
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
        });

        const items = screen.getAllByRole('menuitem');

        await user.click(items[1]);
        await waitFor(() => {
            expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();
        });
    });

    test('should close menu by selecting an item inside Modal', async () => {
        render(
            <Modal open>
                <SimpleMenu />
            </Modal>,
        );
        const user = userEvent.setup();
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();

        await user.click(trigger);
        await waitFor(() => {
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
        });

        const items = screen.getAllByRole('menuitem');

        await user.click(items[1]);
        await waitFor(() => {
            expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();
        });
    });

    test('should have correct keyboard navigation', async () => {
        render(<SimpleMenu />);
        const user = userEvent.setup();
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();

        trigger.focus();
        await user.keyboard(' ');
        await waitFor(() => {
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
        });

        const items = screen.getAllByRole('menuitem');

        await waitFor(() => {
            expect(items[0]).toHaveFocus();
        });
        expect(items[0]).toHaveClass(/active/);
        await user.keyboard('{ArrowDown}');
        expect(items[1]).toHaveClass(/active/);
        await user.keyboard('{ArrowDown}');
        expect(items[2]).toHaveClass(/active/);
        await user.keyboard('{ArrowDown}');
        expect(items[2]).toHaveClass(/active/);
        await user.keyboard('{ArrowUp}');
        expect(items[1]).toHaveClass(/active/);
        await user.keyboard('{ArrowUp}');
        expect(items[0]).toHaveClass(/active/);
        await user.keyboard('{ArrowUp}');
        expect(items[0]).toHaveClass(/active/);
    });

    test('should navigate from the focused item after the pointer leaves an inline menu', async () => {
        render(
            <Menu inline>
                <Menu.Item>One</Menu.Item>
                <Menu.Item>Two</Menu.Item>
                <Menu.Item>Three</Menu.Item>
                <Menu.Item>Four</Menu.Item>
            </Menu>,
        );
        const user = userEvent.setup();
        const items = screen.getAllByRole('menuitem');

        await user.hover(items[2]);
        expect(items[2]).toHaveFocus();

        await user.unhover(items[2]);
        expect(items[2]).toHaveFocus();
        expect(items[2]).not.toHaveClass(/active/);

        await user.keyboard('{ArrowDown}');
        expect(items[3]).toHaveFocus();
        expect(items[3]).toHaveClass(/active/);

        await user.hover(items[3]);
        await user.unhover(items[3]);
        await user.keyboard('{ArrowDown}');
        expect(items[3]).toHaveFocus();
    });

    test('should open submenu by hover', async () => {
        render(<ComplexMenu />);
        const user = userEvent.setup();
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();

        await user.click(trigger);
        await waitFor(() => {
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
        });

        const items = screen.getAllByRole('menuitem');

        expect(screen.queryByTestId(SUBMENU_QA)).not.toBeInTheDocument();

        await user.hover(items[2]);
        await waitFor(() => {
            expect(screen.getByTestId(SUBMENU_QA)).toBeVisible();
        });
    });

    test('should have a single tab stop in an inline menu', async () => {
        render(
            <div>
                <button>Before</button>
                <Menu inline>
                    <Menu.Item>One</Menu.Item>
                    <Menu.Item>Two</Menu.Item>
                    <Menu.Item>Three</Menu.Item>
                </Menu>
                <button>After</button>
            </div>,
        );
        const user = userEvent.setup();
        const items = screen.getAllByRole('menuitem');

        expect(items.map((item) => item.tabIndex)).toEqual([0, -1, -1]);

        await user.tab();
        await user.tab();
        expect(items[0]).toHaveFocus();

        await user.keyboard('{ArrowDown}{ArrowDown}');
        expect(items[2]).toHaveFocus();
        expect(items.map((item) => item.tabIndex)).toEqual([-1, -1, 0]);

        await user.tab({shift: true});
        expect(screen.getByRole('button', {name: 'Before'})).toHaveFocus();
    });

    test('should move focus by Home/End in an inline menu', async () => {
        render(
            <Menu inline>
                <Menu.Item>One</Menu.Item>
                <Menu.Item>Two</Menu.Item>
                <Menu.Item>Three</Menu.Item>
                <Menu.Item disabled>Four</Menu.Item>
            </Menu>,
        );
        const user = userEvent.setup();
        const items = screen.getAllByRole('menuitem');

        await user.tab();
        expect(items[0]).toHaveFocus();

        await user.keyboard('{End}');
        expect(items[2]).toHaveFocus();
        expect(items.map((item) => item.tabIndex)).toEqual([-1, -1, 0, -1]);

        await user.keyboard('{Home}');
        expect(items[0]).toHaveFocus();
        expect(items.map((item) => item.tabIndex)).toEqual([0, -1, -1, -1]);
    });

    test('should open/close submenu by keyboard', async () => {
        render(<ComplexMenu />);
        const user = userEvent.setup();
        const trigger = screen.getByTestId(TRIGGER_QA);

        expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();

        await user.click(trigger);
        await waitFor(() => {
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
        });

        const items = screen.getAllByRole('menuitem', {});

        expect(screen.queryByTestId(SUBMENU_QA)).not.toBeInTheDocument();

        act(() => {
            items[2].focus();
        });
        await user.keyboard('{ArrowRight}');
        await waitFor(() => {
            expect(screen.getByTestId(SUBMENU_QA)).toBeVisible();
        });

        // eslint-disable-next-line testing-library/prefer-screen-queries
        const subitems = getAllByRole(screen.getByTestId(SUBMENU_QA), 'menuitem');
        expect(items[2]).toHaveClass(/hovered/);
        expect(subitems[0]).toHaveClass(/active/);
        await waitFor(() => {
            expect(subitems[0]).toHaveFocus();
        });

        await user.keyboard('{ArrowLeft}');
        await waitFor(() => {
            expect(screen.queryByTestId(SUBMENU_QA)).not.toBeInTheDocument();
        });
        expect(items[2]).toHaveClass(/active/);
    });

    test.each([
        ['{ArrowRight}', <ComplexMenu key="button" />],
        ['{Enter}', <ComplexMenu key="button" />],
        ['{Enter}', <LinkSubmenuMenu key="link" />],
        ['[Space]', <LinkSubmenuMenu key="link" />],
    ])(
        'should close only the submenu by Escape when it was opened by %s (%#)',
        async (openKey, menu) => {
            render(menu);
            const user = userEvent.setup();

            await user.click(screen.getByTestId(TRIGGER_QA));
            await waitFor(() => {
                expect(screen.getByTestId(MENU_QA)).toBeVisible();
            });

            const items = screen.getAllByRole('menuitem');
            act(() => {
                items[2].focus();
            });
            await user.keyboard(openKey);
            await waitFor(() => {
                expect(screen.getByTestId(SUBMENU_QA)).toBeVisible();
            });
            // Focus moves into the submenu on the next frame
            // eslint-disable-next-line testing-library/prefer-screen-queries
            const subitems = getAllByRole(screen.getByTestId(SUBMENU_QA), 'menuitem');
            await waitFor(() => {
                expect(subitems[0]).toHaveFocus();
            });

            await user.keyboard('{Escape}');
            await waitFor(() => {
                expect(screen.queryByTestId(SUBMENU_QA)).not.toBeInTheDocument();
            });
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
            await waitFor(() => {
                expect(items[2]).toHaveFocus();
            });
        },
    );

    test('should close the keyboard-opened submenu with its hover-opened child by Escape', async () => {
        render(<ThreeLevelMenu />);
        const user = userEvent.setup();

        await user.click(screen.getByTestId(TRIGGER_QA));
        await waitFor(() => {
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
        });

        const items = screen.getAllByRole('menuitem');
        act(() => {
            items[1].focus();
        });
        await user.keyboard('{ArrowRight}');
        await waitFor(() => {
            expect(screen.getByTestId(SUBMENU_QA)).toBeVisible();
        });
        // eslint-disable-next-line testing-library/prefer-screen-queries
        const subitems = getAllByRole(screen.getByTestId(SUBMENU_QA), 'menuitem');
        await waitFor(() => {
            expect(subitems[0]).toHaveFocus();
        });

        await user.hover(subitems[1]);
        await waitFor(() => {
            expect(screen.getByTestId(NESTED_SUBMENU_QA)).toBeVisible();
        });

        await user.keyboard('{Escape}');
        await waitFor(() => {
            expect(screen.queryByTestId(SUBMENU_QA)).not.toBeInTheDocument();
        });
        expect(screen.queryByTestId(NESTED_SUBMENU_QA)).not.toBeInTheDocument();
        expect(screen.getByTestId(MENU_QA)).toBeVisible();
    });

    test('should close the whole menu by Escape when the submenu was opened by hover', async () => {
        render(<ComplexMenu />);
        const user = userEvent.setup();

        await user.click(screen.getByTestId(TRIGGER_QA));
        await waitFor(() => {
            expect(screen.getByTestId(MENU_QA)).toBeVisible();
        });

        await user.hover(screen.getAllByRole('menuitem')[2]);
        await waitFor(() => {
            expect(screen.getByTestId(SUBMENU_QA)).toBeVisible();
        });

        await user.keyboard('{Escape}');
        await waitFor(() => {
            expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();
        });
        expect(screen.queryByTestId(SUBMENU_QA)).not.toBeInTheDocument();
    });

    test('should clear the highlight when focus leaves an inline menu', async () => {
        render(
            <div>
                <Menu inline>
                    <Menu.Item>One</Menu.Item>
                    <Menu.Item>Two</Menu.Item>
                    <Menu.Item>Three</Menu.Item>
                </Menu>
                <button>After</button>
            </div>,
        );
        const user = userEvent.setup();
        const items = screen.getAllByRole('menuitem');

        await user.tab();
        await user.keyboard('{ArrowDown}');
        expect(items[1]).toHaveFocus();
        expect(items[1]).toHaveClass(/active/);

        await user.keyboard('{ArrowDown}');
        expect(items[2]).toHaveClass(/active/);

        await user.click(screen.getByRole('button', {name: 'After'}));
        items.forEach((item) => expect(item).not.toHaveClass(/active/));
    });

    test('should not open by hover inside Popup', async () => {
        render(
            <Popup open>
                <SimpleMenu />
            </Popup>,
        );
        const user = userEvent.setup();
        const trigger = screen.getByTestId(TRIGGER_QA);

        await user.hover(trigger);

        expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();
    });

    test('should not open by hover inside Modal', async () => {
        render(
            <Modal open>
                <SimpleMenu />
            </Modal>,
        );
        const user = userEvent.setup();
        const trigger = screen.getByTestId(TRIGGER_QA);

        await user.hover(trigger);

        expect(screen.queryByTestId(MENU_QA)).not.toBeInTheDocument();
    });
});
