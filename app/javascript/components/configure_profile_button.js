import Button from 'components/button_with_icon';
import React from 'react';
import { Link } from 'react-router-dom';
import { inject } from 'mobx-react';

// Public: A component that provides a button to navigate to the
//         configure profile view.
//
//         This is used commonly across the app and builds on top
//         of the more basic <ButtonWithIcon />. See that component
//         for a description of the props it accepts.
//
// Returns <React.Node />
const Component = ({ scoresStore: { currentScoreId }, ...props }) => (
  <Link to={`/scores/${currentScoreId}/edit`}>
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
  </Link>
);

export const ConfigureProfileButton = inject(['scoresStore'])(Component);
