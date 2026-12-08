import * as React from 'react';

import type {Meta, StoryFn} from '@storybook/react-webpack5';

import {Button, TextInput} from '../../..';
import {Menu, MenuItem} from '../../../Menu';
import {cn} from '../../../utils/cn';
import {Sheet} from '../../Sheet';
import type {SheetProps} from '../../Sheet';
import {PINNED_HEADER_SCROLLER_QA} from '../constants';

import './PinnedHeaderShowcase.scss';

const b = cn('sheet-stories-pinned-header-showcase');

const PROJECTS = Array.from({length: 50}, (_, index) => `Project ${index + 1}`);

export default {
    title: 'Components/Overlays/Sheet',
    component: Sheet,
    parameters: {
        docs: {
            description: {
                story: 'The content is a flex column and the list scrolls on its own: the title and the search stay in place.',
            },
        },
    },
} as Meta;

export const PinnedHeader: StoryFn<SheetProps> = (args) => {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState('');

    const projects = PROJECTS.filter((project) =>
        project.toLowerCase().includes(search.trim().toLowerCase()),
    );

    return (
        <React.Fragment>
            <Button onClick={() => setOpen(true)}>Show sheet</Button>
            <Sheet
                title="Projects"
                {...args}
                open={open}
                onOpenChange={setOpen}
                contentClassName={b('content')}
            >
                <TextInput
                    placeholder="Search"
                    value={search}
                    onUpdate={setSearch}
                    controlProps={{'aria-label': 'Search projects'}}
                />
                <div className={b('list')} data-qa={PINNED_HEADER_SCROLLER_QA}>
                    <Menu inline aria-label="Projects">
                        {projects.map((project) => (
                            <MenuItem key={project}>{project}</MenuItem>
                        ))}
                    </Menu>
                </div>
            </Sheet>
        </React.Fragment>
    );
};
