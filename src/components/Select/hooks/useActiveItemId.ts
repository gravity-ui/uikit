import * as React from 'react';

import type {FlattenOption, SelectValueKeyGetter} from '../utils';
import {isSelectGroupTitle} from '../utils';

/** The key of the first navigable (non-disabled, not a group title) option the predicate accepts */
function findOptionKey(
    options: FlattenOption[],
    getKey: SelectValueKeyGetter,
    predicate: (key: string) => boolean,
) {
    for (const option of options) {
        if (isSelectGroupTitle(option) || option.disabled) {
            continue;
        }

        const key = getKey(option.value);

        if (predicate(key)) {
            return key;
        }
    }

    return undefined;
}

function getInitialActiveItemId(
    options: FlattenOption[],
    value: unknown[],
    getKey: SelectValueKeyGetter,
) {
    if (value.length === 0) {
        return findOptionKey(options, getKey, () => true);
    }

    const selectedKeys = new Set(value.map(getKey));
    const selectedKey = findOptionKey(options, getKey, (key) => selectedKeys.has(key));

    return selectedKey ?? findOptionKey(options, getKey, () => true);
}

export function useActiveItemId({
    options,
    value,
    open,
    getKey,
    manualFilter,
}: {
    options: FlattenOption[];
    open: boolean;
    value: unknown[];
    getKey: SelectValueKeyGetter;
    manualFilter?: string;
}) {
    const [activeItemId, setActiveItemId] = React.useState<string>();
    const [previous, setPrevious] = React.useState({open, manualFilter});
    let currentId = activeItemId;

    if (previous.open !== open || previous.manualFilter !== manualFilter) {
        setPrevious({open, manualFilter});
        currentId = undefined;
    }

    let nextId: string | undefined;
    if (open) {
        if (currentId !== undefined) {
            nextId = findOptionKey(options, getKey, (key) => key === currentId);
        }

        if (nextId === undefined && manualFilter === undefined) {
            nextId =
                currentId === undefined
                    ? getInitialActiveItemId(options, value, getKey)
                    : findOptionKey(options, getKey, () => true);
        }
    }

    if (nextId !== activeItemId) {
        setActiveItemId(nextId);
    }

    return [nextId, setActiveItemId] as const;
}
