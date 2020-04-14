import React from 'react';

const listWithCommas = (steps) => {
  switch (steps.length) {
    case 0:
      return null;
    case 1:
      return steps[0];
    case 2:
      return (
        <>
          {steps[0]}
          {' and '}
          {steps[1]}
        </>
      );
    default:
      return [
        ...steps.slice(0, -1).map((step) => (
          <>
            {step}
            {', '}
          </>
        )),
        ' and ',
        steps.slice(-1),
      ];
  }
};

export const Steps = ({ steps = [], parser = listWithCommas }) => (
  <>
    {parser(
      steps.map((text) =>
        text.url ? (
          <a href={text.url}>{text.text}</a>
        ) : (
          <span css={{ textDecoration: 'underline' }}>{text}</span>
        )
      )
    )}
  </>
);
