import React from 'react';

const LoadingBar = ({ children, backgroundColor, display }) => (
  <Container background={backgroundColor} display={display}>
    {children}
  </Container>
);

const Container = props => {
  const { background, display } = props;

  return (
    <div
      css={{
        alignItems: 'center',
        backgroundColor: background,
        color: 'white',
        display,
        fontSize: '14px',
        height: '65px',
        padding: '0 3rem',

        button: {
          height: '35px',
          marginLeft: '1rem',
          minHeight: 0,
          padding: '5px 20px'
        }
      }}
      {...props}
    />
  );
};

export default LoadingBar;
