import { addDecorator, addParameters, configure } from '@storybook/react';
import { create } from '@storybook/theming';
import { withA11y } from '@storybook/addon-a11y';
import { withInfo } from '@storybook/addon-info';
import { withKnobs } from '@storybook/addon-knobs';

addDecorator(withA11y);
addDecorator(withInfo);
addDecorator(withKnobs);

addParameters({
  viewport: { viewports: '' },
  options: {
    enableShortcuts: true,
    hierarchyRootSeparator: /\|/,
    hierarchySeparator: /\./,
    isFullscreen: false,
    panelPosition: 'right',
    showAddonsPanel: true,
    showSearchBox: false,
    storySort: (a, b) =>
      a[1].kind === b[1].kind
        ? 0
        : a[1].id.localeCompare(b[1].id, { numeric: true })
  }
});

configure(
  require.context('../../app/javascript', true, /\.stories\.(js|ts)x?$/),
  module
);
