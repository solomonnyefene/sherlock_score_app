import Button from 'components/button_with_icon';
import React from 'react';

// Public: A component that provides a button to navigate to the
//         configure profile view.
//
//         This is used commonly across the app and builds on top
//         of the more basic <ButtonWithIcon />. See that component
//         for a description of the props it accepts.
//
// Returns <React.Node />
export const ConfigureProfileButton = props => (
  <Button
    css={{
      color: '#4d556a',
      minHeight: 'initial'
    }}
    varienty="outline"
    {...props}
  >
    Configure profile
  </Button>
);
