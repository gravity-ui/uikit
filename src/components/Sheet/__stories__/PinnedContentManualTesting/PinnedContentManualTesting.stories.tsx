// TODO: temporary stories for manual testing on devices, remove before merge
import * as React from 'react';

import type {Meta, StoryFn} from '@storybook/react-webpack5';

import {Button, Flex, Select, Text, TextInput} from '../../..';
import type {SelectProps} from '../../..';
import {ListVirtualizer} from '../../../Virtualizer/ListVirtualizer';
import {MobileProvider} from '../../../mobile';
import {cn} from '../../../utils/cn';
import {Sheet} from '../../Sheet';
import type {SheetProps} from '../../Sheet';

import './PinnedContentManualTesting.scss';

const b = cn('sheet-stories-pinned-content-manual-testing');

const getRows = (count: number) => Array.from({length: count}, (_, index) => `Row ${index + 1}`);

const getOptions = (count: number) =>
    Array.from({length: count}, (_, index) => ({
        value: String(index + 1),
        content: `Option ${index + 1}`,
    }));

export default {
    title: 'Temporary/Sheet pinned content',
} as Meta;

interface CaseProps {
    checks: string[];
    children: React.ReactNode;
}

function Case({checks, children}: CaseProps) {
    return (
        <Flex direction="column" gap="spacing-3" alignItems="flex-start">
            <ul className={b('checks')}>
                {checks.map((check) => (
                    <li key={check}>
                        <Text>{check}</Text>
                    </li>
                ))}
            </ul>
            {children}
        </Flex>
    );
}

type SheetCaseProps = CaseProps & Omit<SheetProps, 'open' | 'onOpenChange' | 'children'>;

function SheetCase({checks, children, ...sheetProps}: SheetCaseProps) {
    const [open, setOpen] = React.useState(false);

    return (
        <Case checks={checks}>
            <Button onClick={() => setOpen(true)}>Open sheet</Button>
            <Sheet title="Sheet" {...sheetProps} open={open} onOpenChange={setOpen}>
                {children}
            </Sheet>
        </Case>
    );
}

function Rows({count}: {count: number}) {
    return (
        <React.Fragment>
            {getRows(count).map((row) => (
                <div key={row} className={b('row')}>
                    {row}
                </div>
            ))}
        </React.Fragment>
    );
}

function SearchableList({count}: {count: number}) {
    const [search, setSearch] = React.useState('');
    const rows = getRows(count).filter((row) =>
        row.toLowerCase().includes(search.trim().toLowerCase()),
    );

    return (
        <React.Fragment>
            <TextInput
                placeholder="Search: type 1, 12, 123"
                value={search}
                onUpdate={setSearch}
                controlProps={{'aria-label': 'Search rows'}}
            />
            <div className={b('list')}>
                {rows.map((row) => (
                    <div key={row} className={b('row')}>
                        {row}
                    </div>
                ))}
            </div>
        </React.Fragment>
    );
}

// --- Sheet: the recipe ---

export const PinnedHeader: StoryFn = () => (
    <SheetCase
        contentClassName={b('content')}
        checks={[
            'The title and the search stay in place, the list scrolls',
            'Scroll the list down, swipe down on the list: the list scrolls back first, the sheet moves only from the top of the list',
            'With the list scrolled, swipe down on the title or the search: the sheet moves',
            'Type in the search: the sheet shrinks to the rows left and grows back when cleared',
            'Focus the search: the on-screen keyboard leaves the list some space or the whole content scrolls',
        ]}
    >
        <SearchableList count={100} />
    </SheetCase>
);

export const PinnedHeaderShortList: StoryFn = () => (
    <SheetCase
        contentClassName={b('content')}
        checks={['The sheet is as tall as its content, nothing scrolls', 'Swipe down closes']}
    >
        <SearchableList count={3} />
    </SheetCase>
);

export const PinnedHeaderAndFooter: StoryFn = () => (
    <SheetCase
        contentClassName={b('content')}
        checks={['The title, the search and the button at the bottom stay, the list scrolls']}
    >
        <SearchableList count={100} />
        <Button view="action" width="max" className={b('footer')}>
            Apply
        </Button>
    </SheetCase>
);

export const PinnedHeaderAlwaysFullHeight: StoryFn = () => (
    <SheetCase
        alwaysFullHeight
        contentClassName={b('content')}
        checks={[
            'The sheet takes the full height, the list scrolls under the search',
            'Type 12 in the search: the sheet keeps its height',
        ]}
    >
        <SearchableList count={100} />
    </SheetCase>
);

export const PinnedHeaderWithoutHideOnContentScroll: StoryFn = () => (
    <SheetCase
        allowHideOnContentScroll={false}
        contentClassName={b('content')}
        checks={[
            'allowHideOnContentScroll={false}: a swipe on the content never moves the sheet',
            'The handle at the top still moves and closes the sheet',
        ]}
    >
        <SearchableList count={100} />
    </SheetCase>
);

// --- Sheet: without the recipe, as before ---

export const BlockContent: StoryFn = () => (
    <SheetCase
        checks={[
            'Regression: the whole content scrolls with the title, as before',
            'Scrolled down, a swipe down scrolls the content back; from the top it moves the sheet',
            'The last row is not glued to the bottom edge (safe area on iPhone)',
        ]}
    >
        <Rows count={60} />
    </SheetCase>
);

export const NestedListWithFixedHeight: StoryFn = () => (
    <SheetCase
        checks={[
            'A list of a fixed height inside a plain content (an old workaround)',
            'Scroll the list down, swipe down on it: the list scrolls back, the sheet does not move',
            'While pulling the sheet down from the top of the list and back up, the list does not scroll',
        ]}
    >
        <Text as="p">Content above the list</Text>
        <div className={b('fixed-height-list')}>
            <Rows count={40} />
        </div>
        <Text as="p">Content below the list</Text>
    </SheetCase>
);

export const NestedListInScrolledSheet: StoryFn = () => (
    <SheetCase
        checks={[
            'Scroll the sheet down until the inner list is in view, keep the inner list at its top',
            'Swipe down on the inner list: the sheet content scrolls back, the sheet does not move',
        ]}
    >
        <Rows count={20} />
        <div className={b('fixed-height-list')}>
            <Rows count={40} />
        </div>
        <Rows count={20} />
    </SheetCase>
);

export const HorizontalScroller: StoryFn = () => (
    <SheetCase
        checks={[
            'The cards scroll sideways',
            'Scroll the cards sideways, then swipe down on them: the sheet moves',
        ]}
    >
        <div className={b('horizontal')}>
            {getRows(20).map((row) => (
                <div key={row} className={b('card')}>
                    {row}
                </div>
            ))}
        </div>
        <Rows count={5} />
    </SheetCase>
);

// --- Select on mobile ---

interface SelectCaseProps extends CaseProps {
    virtualized?: boolean;
}

function SelectCase({checks, children, virtualized}: SelectCaseProps) {
    return (
        <Case checks={checks}>
            <MobileProvider mobile>
                {virtualized ? (
                    <ListVirtualizer minItemsCount={0}>{children}</ListVirtualizer>
                ) : (
                    children
                )}
            </MobileProvider>
        </Case>
    );
}

export const SelectFilterable: StoryFn = () => (
    <SelectCase
        checks={[
            'The label and the filter stay, the list scrolls',
            'Scroll the list down, swipe down on it: the list scrolls back first',
            'Type in the filter: the sheet shrinks and grows back',
            'There is one scroll only (#1666)',
        ]}
    >
        <Select label="Number" filterable options={getOptions(200)} />
    </SelectCase>
);

export const SelectNotFilterable: StoryFn = () => (
    <SelectCase checks={['The label stays, the list scrolls', 'There is one scroll only (#1666)']}>
        <Select label="Number" options={getOptions(200)} />
    </SelectCase>
);

export const SelectVirtualized: StoryFn = () => (
    <SelectCase
        virtualized
        checks={[
            'A virtualized list of 1000 options: scrolls smoothly to the end',
            'Type 999 in the filter: the option is found and can be selected',
        ]}
    >
        <Select label="Number" filterable options={getOptions(1000)} />
    </SelectCase>
);

export const SelectShortList: StoryFn = () => (
    <SelectCase checks={['The sheet is as tall as its content, nothing scrolls']}>
        <Select label="Number" filterable options={getOptions(3)} />
    </SelectCase>
);

export const SelectMultiple: StoryFn = () => (
    <SelectCase checks={['Multiple selection: the label and the filter stay, the list scrolls']}>
        <Select label="Numbers" multiple filterable options={getOptions(100)} />
    </SelectCase>
);

const renderPopupAround: SelectProps['renderPopup'] = ({renderFilter, renderList}) => (
    <React.Fragment>
        {renderFilter()}
        <Text color="secondary" className={b('hint')}>
            A hint between the filter and the list
        </Text>
        {renderList()}
        <Button view="action" width="max" className={b('footer')}>
            Add an option
        </Button>
    </React.Fragment>
);

export const SelectRenderPopupAround: StoryFn = () => (
    <SelectCase
        checks={['renderPopup: the filter, the hint and the button stay, the list scrolls']}
    >
        <Select
            label="Number"
            filterable
            options={getOptions(200)}
            renderPopup={renderPopupAround}
        />
    </SelectCase>
);

const renderPopupWrapped: SelectProps['renderPopup'] = ({renderFilter, renderList}) => (
    <div>
        {renderFilter()}
        {renderList()}
    </div>
);

export const SelectRenderPopupWrapped: StoryFn = () => (
    <SelectCase
        checks={[
            'renderPopup wraps the filter and the list in a div: the whole content scrolls with the label, as before',
        ]}
    >
        <Select
            label="Number"
            filterable
            options={getOptions(200)}
            renderPopup={renderPopupWrapped}
        />
    </SelectCase>
);
