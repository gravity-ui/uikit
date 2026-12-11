import {composeStories} from '@storybook/react-webpack5';

import * as stories from '../__stories__/DefaultShowcase/DefaultShowcase.stories';
import * as pinnedHeaderStories from '../__stories__/PinnedHeaderShowcase/PinnedHeaderShowcase.stories';

export const SheetStories = composeStories(stories);
export const SheetPinnedHeaderStories = composeStories(pinnedHeaderStories);
