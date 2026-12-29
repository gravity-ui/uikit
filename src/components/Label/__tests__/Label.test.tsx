import {ArrowLeft, ArrowRight, ArrowUpRightFromSquare} from '@gravity-ui/icons';
import {userEvent} from '@testing-library/user-event';

import {render, screen, waitFor} from '../../../../test-utils/utils';
import {Icon} from '../../Icon';
import type {IconData} from '../../Icon';
import {ThemeProvider} from '../../theme';
import {Label} from '../Label';

function getIconMarkup(data: IconData) {
    const {container, unmount} = render(<Icon data={data} />);
    // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
    const markup = container.querySelector('svg')?.innerHTML;
    unmount();
    return markup;
}

function getLinkIconMarkup() {
    return document.querySelector('.g-label__addon_side_end svg')?.innerHTML;
}

describe('Label type="link"', () => {
    test('renders a link with href', () => {
        render(
            <Label type="link" href="/labels/stable">
                stable
            </Label>,
        );

        expect(screen.getByRole('link', {name: 'stable'})).toHaveAttribute(
            'href',
            '/labels/stable',
        );
    });

    test('uses ArrowRight icon by default and external icon for target="_blank"', () => {
        const arrowRight = getIconMarkup(ArrowRight);
        const external = getIconMarkup(ArrowUpRightFromSquare);
        expect(arrowRight).not.toEqual(external);

        const {rerender} = render(
            <Label type="link" href="/a">
                a
            </Label>,
        );
        expect(getLinkIconMarkup()).toEqual(arrowRight);

        rerender(
            <Label type="link" href="/a" target="_blank">
                a
            </Label>,
        );
        expect(getLinkIconMarkup()).toEqual(external);
        expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
    });

    test('uses ArrowLeft icon in RTL', () => {
        const arrowLeft = getIconMarkup(ArrowLeft);

        render(
            <Label type="link" href="/a">
                a
            </Label>,
            {
                wrapper: ({children}) => (
                    <ThemeProvider theme="light" direction="rtl">
                        {children}
                    </ThemeProvider>
                ),
            },
        );

        expect(getLinkIconMarkup()).toEqual(arrowLeft);
    });

    test('calls onClick', async () => {
        const onClick = jest.fn((event: React.MouseEvent) => event.preventDefault());
        render(
            <Label type="link" href="/a" onClick={onClick}>
                a
            </Label>,
        );

        await userEvent.click(screen.getByRole('link'));

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    test('disabled link has no href, is not focusable and ignores clicks', async () => {
        const onClick = jest.fn();
        render(
            <Label type="link" href="/a" onClick={onClick} disabled>
                a
            </Label>,
        );
        const link = screen.getByRole('link');

        expect(link).not.toHaveAttribute('href');
        expect(link).toHaveAttribute('aria-disabled', 'true');

        await userEvent.tab();
        expect(link).not.toHaveFocus();

        link.click();
        expect(onClick).not.toHaveBeenCalled();
    });

    test('icon-only link takes accessible name from title', () => {
        render(<Label type="link" href="/a" title="Open label" />);

        expect(screen.getByRole('link', {name: 'Open label'})).toBeInTheDocument();
    });
});

describe('Label type="copy"', () => {
    beforeEach(() => {
        Object.defineProperty(navigator, 'clipboard', {
            value: {writeText: jest.fn().mockResolvedValue(undefined)},
            configurable: true,
        });
    });

    afterEach(() => {
        Object.defineProperty(navigator, 'clipboard', {value: undefined, configurable: true});
    });

    test('copies copyText and calls onCopy on copy button click', async () => {
        const onCopy = jest.fn();
        render(
            <Label type="copy" copyText="text to copy" copyButtonLabel="Copy" onCopy={onCopy}>
                Label
            </Label>,
        );

        await userEvent.click(screen.getByRole('button', {name: 'Copy'}));

        await waitFor(() => expect(onCopy).toHaveBeenCalledWith('text to copy', true));
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith('text to copy');
    });

    test('renders no copy button without content', () => {
        render(<Label type="copy" copyText="text to copy" copyButtonLabel="Copy" />);

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    test('disabled copy button does not copy', async () => {
        const onCopy = jest.fn();
        render(
            <Label
                type="copy"
                copyText="text to copy"
                copyButtonLabel="Copy"
                onCopy={onCopy}
                disabled
            >
                Label
            </Label>,
        );
        const button = screen.getByRole('button', {name: 'Copy'});

        expect(button).toBeDisabled();
        await userEvent.click(button);
        expect(onCopy).not.toHaveBeenCalled();
    });
});

describe('Label type="close"', () => {
    test('calls onCloseClick on close button click', async () => {
        const onCloseClick = jest.fn();
        render(
            <Label type="close" closeButtonLabel="Close" onCloseClick={onCloseClick}>
                Label
            </Label>,
        );

        await userEvent.click(screen.getByRole('button', {name: 'Close'}));

        expect(onCloseClick).toHaveBeenCalledTimes(1);
    });

    test('renders no close button without content', () => {
        render(<Label type="close" closeButtonLabel="Close" onCloseClick={jest.fn()} />);

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    test('disabled close button does not call onCloseClick', async () => {
        const onCloseClick = jest.fn();
        render(
            <Label type="close" closeButtonLabel="Close" onCloseClick={onCloseClick} disabled>
                Label
            </Label>,
        );
        const button = screen.getByRole('button', {name: 'Close'});

        expect(button).toBeDisabled();
        await userEvent.click(button);
        expect(onCloseClick).not.toHaveBeenCalled();
    });
});
