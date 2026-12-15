import * as React from 'react';

import {faker} from '@faker-js/faker/locale/en';
import type {Meta, StoryContext, StoryObj} from '@storybook/react-webpack5';

import {toaster} from '../../../toaster-singleton';
import type {ButtonView} from '../../Button';
import {BUTTON_VIEWS} from '../../Button/constants';
import {Text} from '../../Text';
import {ToasterProvider} from '../Provider/ToasterProvider';
import {Toast} from '../Toast/Toast';
import {ToasterComponent} from '../ToasterComponent/ToasterComponent';
import {TOAST_THEMES} from '../constants';
import {useToaster} from '../hooks/useToaster';
import type {ToastAction} from '../types';

import {ToasterDemo} from './ToasterShowcase';

const views: ButtonView[] = [
    'normal',
    'action',
    'outlined',
    'outlined-info',
    'outlined-danger',
    'raised',
    'flat',
    'flat-info',
    'flat-danger',
    'flat-secondary',
    'contrast',
    'contrast-inverted',
    'contrast-light',
    'contrast-dark',
];

function viewSelect(name: string) {
    return {
        name,
        control: 'select' as const,
        defaultValue: 'outlined',
        options: views,
        if: {arg: 'setActions'},
    };
}

const disabledControl = {
    table: {
        disable: true,
    },
};

function booleanControl(label: string) {
    return {
        name: label,
        control: 'boolean' as const,
    };
}

export default {
    title: 'Components/Feedback/Toaster',
    component: Toast,
    decorators: [
        function withToasters(Story) {
            return (
                <ToasterProvider toaster={toaster}>
                    <Story />
                </ToasterProvider>
            );
        },
    ],
} as Meta<typeof Toast>;

type ToastStoryProps = React.ComponentProps<typeof Toast> &
    React.ComponentProps<typeof ToasterDemo>;
type ActionsStory = StoryObj<Extract<ToastStoryProps, {renderFooter?: never}>>;
type FooterStory = StoryObj<Extract<ToastStoryProps, {actions?: never}>>;

export const Default: ActionsStory = {
    args: {
        setTitle: true,
        showCloseIcon: true,
        allowAutoHiding: true,
    },
    argTypes: {
        mobile: disabledControl,
        name: disabledControl,
        title: disabledControl,
        className: disabledControl,
        autoHiding: disabledControl,
        content: disabledControl,
        theme: disabledControl,
        isClosable: disabledControl,
        actions: disabledControl,
        renderFooter: disabledControl,
        removeCallback: disabledControl,
        createSameName: booleanControl('Same name'),
        showCloseIcon: booleanControl('Show close icon'),
        setTimeout: booleanControl('Set custom timeout'),
        allowAutoHiding: booleanControl('Allow auto hiding'),
        setTitle: booleanControl('Add title'),
        setContent: booleanControl('Add content'),
        setActions: booleanControl('Add action'),
        action1View: viewSelect('Action 1 view'),
        action2View: viewSelect('Action 2 view'),
    },
    render: (props) => <ToasterDemo {...props} />,
};

function getAction(): ToastAction {
    return {
        onClick: () => {},
        label: faker.lorem.words(1),
        view: faker.helpers.arrayElement(BUTTON_VIEWS),
        removeAfterClick: false,
    };
}

export const ToastPlayground: ActionsStory = {
    name: 'Toast (Playground)',
    args: {
        mobile: false,
        autoHiding: false,
        isClosable: faker.datatype.boolean(),
        title: faker.lorem.words(5),
        content: faker.lorem.sentences(2),
        theme: faker.helpers.arrayElement(TOAST_THEMES),
        actions: faker.helpers.uniqueArray(getAction, faker.number.int({min: 1, max: 2})),
    },
    argTypes: {
        name: disabledControl,
        addedAt: disabledControl,
        renderIcon: disabledControl,
        renderFooter: disabledControl,
        removeCallback: disabledControl,
    },
    render: RenderToast,
};

function RenderToast(
    args: React.ComponentProps<typeof Toast>,
    context: Pick<StoryContext, 'globals'>,
) {
    const toaster = useToaster();

    React.useEffect(() => {
        const toastId = 'demo-toast';
        toaster.add({
            ...args,
            name: toastId,
        });

        return () => toaster.remove(toastId);
    }, [args, toaster]);

    return (
        <ToasterComponent
            mobile={args.mobile}
            hasPortal={context.globals.screenshotTests !== true}
        />
    );
}

export const WithFooter: FooterStory = {
    argTypes: ToastPlayground.argTypes,
    render: RenderToast,
    name: 'Toast with a footer',
    args: {
        mobile: false,
        autoHiding: false,
        title: 'Notification settings saved',
        content: 'Your email preferences have been updated.',
        theme: 'success',
        isClosable: true,
        renderFooter: ({renderActions}) => (
            <React.Fragment>
                {renderActions([
                    {label: 'View settings', onClick: () => {}, removeAfterClick: false},
                ])}
                <Text
                    as="div"
                    variant="body-2"
                    color="complementary"
                    style={{
                        borderBlockStart: '1px solid var(--g-color-line-generic)',
                        marginBlockStart: 'var(--g-spacing-3)',
                        paddingBlockStart: 'var(--g-spacing-2)',
                    }}
                >
                    Changes apply to new notifications only.
                </Text>
            </React.Fragment>
        ),
    },
};
