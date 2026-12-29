import * as React from 'react';

import type {Meta, StoryObj} from '@storybook/react-webpack5';

import {Text} from '../../../Text';
import {Flex} from '../../../layout';
import {TextEllipsis} from '../TextEllipsis';
import type {TextEllipsisPosition} from '../types';
import {useTextEllipsis} from '../useTextEllipsis';

const meta: Meta<typeof TextEllipsis> = {
    title: 'Lab/TextEllipsis',
    component: TextEllipsis,
};

export default meta;

type Story = StoryObj<typeof TextEllipsis>;

const PATH = 'path/to/some/deeply/nested/folder/file-name.tsx';
const SHORT = 'file-name.tsx';
const HEBREW = 'שלום עולם, זהו טקסט ארוך מאוד שצריך לקצר';
const POSITIONS: TextEllipsisPosition[] = ['start', 'center', 'end'];
const ALIGNMENTS = ['start', 'end'] as const;
const WIDTH = 200;

// The dashed outline marks the edges of the box the text is truncated in: the
// visible string sits flush with one of them
const boxStyle: React.CSSProperties = {outline: '1px dashed var(--g-color-line-generic)'};

function Caption({children}: {children: React.ReactNode}) {
    return (
        <Text color="secondary" variant="caption-2">
            {children}
        </Text>
    );
}

interface BoxProps {
    children: React.ReactNode;
    textAlign?: React.CSSProperties['textAlign'];
}

function Box({children, textAlign}: BoxProps) {
    return <div style={{...boxStyle, textAlign}}>{children}</div>;
}

interface GridProps {
    children: React.ReactNode;
    columns: number;
    dir?: 'rtl';
}

// Rows of a caption followed by boxes of the same width
function Grid({children, columns, dir}: GridProps) {
    return (
        <div
            dir={dir}
            style={{
                alignItems: 'center',
                columnGap: 16,
                display: 'grid',
                gridTemplateColumns: `max-content repeat(${columns}, ${WIDTH}px)`,
                rowGap: 8,
            }}
        >
            {children}
        </div>
    );
}

// A sandbox: the text and the position are editable in the Controls panel, and
// the box is resized by its corner
export const Default: Story = {
    render: (args) => (
        <div
            style={{
                ...boxStyle,
                maxWidth: '100%',
                overflow: 'hidden',
                paddingBlockEnd: 16,
                resize: 'horizontal',
                width: WIDTH,
            }}
        >
            <TextEllipsis {...args} />
        </div>
    ),
    args: {
        children: PATH,
        position: 'end',
    },
    argTypes: {
        children: {
            control: 'text',
            description: 'The text',
        },
        position: {
            control: 'inline-radio',
            options: POSITIONS,
            description: 'Where the ellipsis replaces the text',
        },
    },
    parameters: {
        controls: {include: ['children', 'position']},
    },
};

// The three positions of the ellipsis on the same text
export const Positions: Story = {
    render: () => (
        <Grid columns={1}>
            {POSITIONS.map((position) => (
                <React.Fragment key={position}>
                    <Caption>{position}</Caption>
                    <Box>
                        <TextEllipsis position={position}>{PATH}</TextEllipsis>
                    </Box>
                </React.Fragment>
            ))}
        </Grid>
    ),
};

// The visible string follows the text-align of its parent: with either value it
// is flush with the aligned edge, truncated or not
export const Alignment: Story = {
    render: () => (
        <Grid columns={ALIGNMENTS.length}>
            <span />
            {ALIGNMENTS.map((alignment) => (
                <Caption key={alignment}>text-align: {alignment}</Caption>
            ))}
            {POSITIONS.map((position) => (
                <React.Fragment key={position}>
                    <Caption>{position}</Caption>
                    {ALIGNMENTS.map((alignment) => (
                        <Box key={alignment} textAlign={alignment}>
                            <TextEllipsis position={position}>{PATH}</TextEllipsis>
                        </Box>
                    ))}
                </React.Fragment>
            ))}
            <Caption>fits</Caption>
            {ALIGNMENTS.map((alignment) => (
                <Box key={alignment} textAlign={alignment}>
                    <TextEllipsis>{SHORT}</TextEllipsis>
                </Box>
            ))}
        </Grid>
    ),
};

// A right-to-left interface: start and end are those of the string itself, so a
// left-to-right path keeps its logical start or end
export const Rtl: Story = {
    render: () => (
        <Grid columns={2} dir="rtl">
            <span />
            <Caption>LTR text</Caption>
            <Caption>RTL text</Caption>
            {POSITIONS.map((position) => (
                <React.Fragment key={position}>
                    <Caption>{position}</Caption>
                    <Box>
                        <TextEllipsis position={position}>{PATH}</TextEllipsis>
                    </Box>
                    <Box>
                        <TextEllipsis position={position}>{HEBREW}</TextEllipsis>
                    </Box>
                </React.Fragment>
            ))}
        </Grid>
    ),
};

// The hook: a file name keeps its extension, and the full name is shown in a
// title only when it is truncated
function FileName({name}: {name: string}) {
    const dot = name.lastIndexOf('.');
    const {getFullTextProps, getRootProps, getVisibleTextProps, truncated} = useTextEllipsis({
        keepEnd: dot > 0 ? name.length - dot : 0,
        text: name,
    });

    return (
        <span {...getRootProps({title: truncated ? name : undefined})}>
            <span {...getFullTextProps()} />
            <span {...getVisibleTextProps()} />
        </span>
    );
}

const fileNames = [
    'quarterly-financial-report-final-version-2026.pdf',
    'IMG_20261216_183045_HDR_edited_for_print.jpeg',
    'notes.txt',
];

export const Hook: Story = {
    render: () => (
        <Flex direction="column" gap="spacing-2" style={{width: WIDTH}}>
            {fileNames.map((name) => (
                <Box key={name}>
                    <FileName name={name} />
                </Box>
            ))}
        </Flex>
    ),
};
