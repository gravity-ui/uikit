import {ArrowRotateLeft, Copy, Picture, Scissors, Text, TrashBin} from '@gravity-ui/icons';

import {Hotkey} from '../../Hotkey';
import {Icon} from '../../Icon';
import {Menu} from '../Menu';
import {MenuTrigger} from '../MenuTrigger';
import type {MenuItemTheme, MenuProps} from '../types';

export function InlineMenu({size}: {size: MenuProps['size']}) {
    return (
        <Menu inline size={size}>
            <Menu.Item qa="item">
                <span data-qa="text">Item</span>
            </Menu.Item>
        </Menu>
    );
}

/** Icons, hotkeys in the arrow slot, a divider, a danger and a disabled item */
export function FullMenu({size}: {size?: MenuProps['size']}) {
    return (
        <Menu inline size={size} style={{width: 240}}>
            <Menu.Item icon={<Icon data={ArrowRotateLeft} />} arrow={<Hotkey value="mod z" />}>
                Undo
            </Menu.Item>
            <Menu.Item icon={<Icon data={Scissors} />} arrow={<Hotkey value="mod x" />} disabled>
                Cut
            </Menu.Item>
            <Menu.Item icon={<Icon data={Copy} />}>Copy</Menu.Item>
            <Menu.Divider />
            <Menu.Item icon={<Icon data={TrashBin} />} theme="danger">
                Delete
            </Menu.Item>
        </Menu>
    );
}

const THEMES: MenuItemTheme[] = ['normal', 'info', 'success', 'warning', 'danger', 'utility'];

export function ThemesMenu({disabled}: {disabled?: boolean}) {
    return (
        <Menu inline style={{width: 200}}>
            {THEMES.map((theme) => (
                <Menu.Item
                    key={theme}
                    theme={theme}
                    disabled={disabled}
                    icon={<Icon data={Copy} />}
                >
                    {theme}
                </Menu.Item>
            ))}
        </Menu>
    );
}

export function SelectionMenu() {
    return (
        <Menu inline style={{width: 200}}>
            <Menu.Item selected>Selected</Menu.Item>
            <Menu.Item selected={false}>Not selected</Menu.Item>
            <Menu.Item selected disabled>
                Selected disabled
            </Menu.Item>
            <Menu.Item selected icon={<Icon data={Copy} />}>
                Selected with icon
            </Menu.Item>
        </Menu>
    );
}

/** Items without an icon or an arrow keep the column of those that have them */
export function AlignmentMenu() {
    return (
        <Menu inline style={{width: 220}}>
            <Menu.Item>No icon</Menu.Item>
            <Menu.Item icon={<Icon data={Copy} />}>Icon</Menu.Item>
            <Menu.Item arrow={<Hotkey value="mod c" />}>Arrow</Menu.Item>
            <Menu.Item icon={<Icon data={Copy} />} arrow={<Hotkey value="mod c" />}>
                Icon and arrow
            </Menu.Item>
            <Menu.Item>A long title that takes more than one line of the menu</Menu.Item>
        </Menu>
    );
}

export function LinksMenu() {
    return (
        <Menu inline style={{width: 200}}>
            <Menu.Item href="#first" qa="link">
                Link
            </Menu.Item>
            <Menu.Item href="#second" disabled>
                Disabled link
            </Menu.Item>
        </Menu>
    );
}

export function HoverMenu() {
    return (
        <Menu inline style={{width: 200}}>
            <Menu.Item qa="first">First</Menu.Item>
            <Menu.Item qa="second">Second</Menu.Item>
            <Menu.Item qa="selected" selected>
                Selected
            </Menu.Item>
        </Menu>
    );
}

/** The popup is laid out inside the area of the wrapper, so the screenshot includes it */
export function PopupMenu({withSubmenu}: {withSubmenu?: boolean}) {
    return (
        <div style={{width: 420, height: 240}}>
            <Menu defaultOpen trigger={<MenuTrigger aria-label="Actions" />}>
                <Menu.Item icon={<Icon data={Copy} />}>Copy</Menu.Item>
                <Menu.Item icon={<Icon data={Scissors} />}>Cut</Menu.Item>
                <Menu.Divider />
                {withSubmenu ? (
                    <Menu.Item qa="submenu" icon={<Icon data={Picture} />}>
                        Copy as
                        <Menu>
                            <Menu.Item icon={<Icon data={Text} />}>Text</Menu.Item>
                            <Menu.Item icon={<Icon data={Picture} />}>Image</Menu.Item>
                        </Menu>
                    </Menu.Item>
                ) : null}
                <Menu.Item icon={<Icon data={TrashBin} />} theme="danger">
                    Delete
                </Menu.Item>
            </Menu>
        </div>
    );
}
