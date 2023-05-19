import React from 'react';

// Public: Take an Array of Strings and render them as a bullet list.
//
//         This was created to be used in stories and so has some
//         indentation styles to make it look good there.
//
// steps - An Array of Strings of the events we want to display.
//
// Return <React.Node>
export const BulletList = ({ steps = [] }) =>
  steps && steps.length ? (
    <ul
      css={{
        listStyleType: 'disc',
        paddingInlineStart: 20
      }}
    >
      {steps.map(step => (
        <li key={step} css={{ margin: '0.5rem 2rem' }}>
          <em>{step}</em>
        </li>
      ))}
    </ul>
  ) : null;
