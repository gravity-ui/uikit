import * as React from 'react';

import {MobileProvider} from '../../mobile';
import {Select} from '../Select';
import type {SelectProps} from '../types';

const OPTIONS = Array.from({length: 200}, (_, index) => ({
    value: String(index + 1),
    content: `Option ${index + 1}`,
}));

function MobileSelect(props: Pick<SelectProps, 'renderFilter' | 'renderPopup'>) {
    return (
        <MobileProvider mobile>
            <Select label="Number" filterable options={OPTIONS} {...props} />
        </MobileProvider>
    );
}

const renderRoundedPopup: SelectProps['renderPopup'] = ({renderFilter, renderList}) => (
    <div style={{overflow: 'hidden', borderRadius: 'var(--g-border-radius-m)'}}>
        {renderFilter()}
        {renderList()}
    </div>
);

export function RoundedPopupSelect() {
    return <MobileSelect renderPopup={renderRoundedPopup} />;
}

const renderFixedHeightList: SelectProps['renderPopup'] = ({renderFilter, renderList}) => (
    <React.Fragment>
        {renderFilter()}
        <div style={{height: 200}}>{renderList()}</div>
    </React.Fragment>
);

export function FixedHeightListSelect() {
    return <MobileSelect renderPopup={renderFixedHeightList} />;
}

const renderClippingFilter: SelectProps['renderFilter'] = ({inputProps, ref}) => (
    <div data-qa="clipping-filter" style={{overflow: 'hidden', padding: 4}}>
        <input {...inputProps} ref={ref} style={{boxSizing: 'border-box', width: '100%'}} />
    </div>
);

export function ClippingFilterSelect() {
    return <MobileSelect renderFilter={renderClippingFilter} />;
}
