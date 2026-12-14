import * as React from 'react';

import {Gear} from '@gravity-ui/icons';
import type {Meta, StoryObj} from '@storybook/react-webpack5';
import {action} from 'storybook/actions';

import {Showcase} from '../../../demo/Showcase';
import {ShowcaseItem} from '../../../demo/ShowcaseItem';
import {Button} from '../../Button';
import {Icon as IconComponent} from '../../Icon';
import {TextArea} from '../../controls/TextArea';
import {Alert} from '../Alert';
import {
    alignCases,
    cornersCases,
    layoutCases,
    sizeCases,
    themeCases,
    viewCases,
} from '../__tests__/cases';
import type {AlertProps} from '../types';

export default {
    title: 'Components/Feedback/Alert',
    component: Alert,
} as Meta;

type Story = StoryObj<typeof Alert>;

export const Default: Story = {
    args: {
        onClose: action('onClose'),
        title: 'Where will you go, hero?',
        message: 'Choose wisely: the end of the fairy tale depends on your decision',
    },
};

export const TitleOnly: Story = {
    args: {
        ...Default.args,
        message: undefined,
    },
};

export const MessageOnly: Story = {
    parameters: {
        controls: {include: ['message', 'theme', 'view', 'align', 'actions']},
    },
    render: (args) => (
        <Showcase>
            {layoutCases.flatMap((layout) =>
                sizeCases.map((size) => (
                    <ShowcaseItem
                        title={`${size.toUpperCase()} · ${layout}`}
                        key={`${size}-${layout}`}
                    >
                        <div style={{width: 480, maxWidth: '100%'}}>
                            <Alert {...args} title={undefined} size={size} layout={layout} />
                        </div>
                    </ShowcaseItem>
                )),
            )}
        </Showcase>
    ),
    args: {
        theme: 'info',
        message:
            'This message has no title. Its text wraps onto several lines, while the icon stays aligned with the first line.',
        actions: [{text: 'First action'}, {text: 'Second action'}],
        onClose: action('onClose'),
    },
};

export const Theme: Story = {
    render: (args) => (
        <Showcase>
            {themeCases.map((theme, index) => (
                <ShowcaseItem title={theme} key={index}>
                    <Alert {...args} theme={theme} />
                </ShowcaseItem>
            ))}
        </Showcase>
    ),
    args: {
        ...Default.args,
    },
};

export const Size: Story = {
    render: (args) => (
        <Showcase>
            {sizeCases.map((size, index) => (
                <ShowcaseItem title={size} key={index}>
                    <Alert {...args} size={size} />
                </ShowcaseItem>
            ))}
        </Showcase>
    ),
    args: {
        ...Default.args,
        actions: [{text: 'First action'}],
    },
};

export const CustomIcon: Story = {
    args: {
        ...Default.args,
        icon: <IconComponent size={16} data={Gear} />,
    },
};

export const WithoutCloseBtn: Story = {
    args: {
        ...Default.args,
        onClose: undefined,
    },
};

export const Corners: Story = {
    render: (args) => (
        <Showcase>
            {cornersCases.map((corners, index) => (
                <ShowcaseItem title={corners || ''} key={index}>
                    <Alert {...args} corners={corners} />
                </ShowcaseItem>
            ))}
        </Showcase>
    ),
    args: {
        ...Default.args,
    },
};

export const View: Story = {
    render: (args) => (
        <Showcase>
            {viewCases.map((view, index) => (
                <ShowcaseItem title={view || ''} key={index}>
                    <Alert {...args} view={view} />
                </ShowcaseItem>
            ))}
        </Showcase>
    ),
    args: {
        ...Default.args,
    },
};

export const Layout: Story = {
    render: (args) => (
        <Showcase>
            {layoutCases.map((layout, index) => (
                <ShowcaseItem title={layout || ''} key={index}>
                    <Alert {...args} layout={layout} />
                </ShowcaseItem>
            ))}
        </Showcase>
    ),
    args: {
        ...Default.args,
        actions: [{text: 'First action'}, {text: 'Second action'}],
    },
};

export const ContentWidth: Story = {
    render: (args) => (
        <div style={{width: 860}}>
            <Alert
                {...args}
                message={
                    <React.Fragment>
                        <TextArea
                            placeholder="Edit draft description"
                            rows={3}
                            controlProps={{'aria-label': 'Edit draft description'}}
                        />
                        <div style={{display: 'flex', gap: 16, marginTop: 8}}>
                            <Button view="normal">Save</Button>
                            <Button view="flat">Cancel</Button>
                        </div>
                    </React.Fragment>
                }
            />
        </div>
    ),
    args: {
        ...Default.args,
        theme: 'info',
        layout: 'horizontal',
        title: 'Version 1 is not published yet',
        onClose: undefined,
    },
};

export const ActionsLayout: Story = {
    render: (args) => (
        <Showcase>
            {layoutCases.map((layout, layoutIdx) =>
                layoutCases.map((actionsLayout, actionsLayoutIdx) => (
                    <ShowcaseItem
                        title={`Layout: ${layout}, Actions layout: ${actionsLayout}`}
                        key={layoutIdx + actionsLayoutIdx}
                    >
                        <Alert {...args} layout={layout} actionsLayout={actionsLayout} />
                    </ShowcaseItem>
                )),
            )}
        </Showcase>
    ),
    args: {
        ...Default.args,
        actions: [{text: 'First action'}, {text: 'Second action'}],
    },
};

const rightActionText = 'To the right (lose the horse)';
const centerActionText = 'Straight (find a wife)';
const leftActionText = 'To the left (CC 235.2)';

const actionCases: Array<{
    caseTitle: string;
    propValue: AlertProps['actions'];
}> = [
    {
        caseTitle: 'Full width action',
        propValue: <Alert.Action>{rightActionText}</Alert.Action>,
    },
    {
        caseTitle: 'One action',
        propValue: [{text: rightActionText, handler: action('actionHandler')}],
    },
    {
        caseTitle: 'Tree actions via array',
        propValue: [{text: leftActionText}, {text: centerActionText}, {text: rightActionText}],
    },
];

export const Actions: Story = {
    render: (args) => (
        <Showcase>
            {actionCases.map(({caseTitle, propValue}, index) => (
                <ShowcaseItem title={caseTitle} key={index}>
                    <Alert {...args} actions={propValue} />
                </ShowcaseItem>
            ))}
        </Showcase>
    ),
    args: {
        ...Default.args,
    },
};

export const Align: Story = {
    render: (args) => (
        <Showcase>
            {alignCases.map((align, index) => (
                <ShowcaseItem title={align || ''} key={index}>
                    <Alert {...args} align={align} />
                </ShowcaseItem>
            ))}
        </Showcase>
    ),
    args: {
        ...Default.args,
    },
};
