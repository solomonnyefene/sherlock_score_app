import React from 'react';

const LoadingBar = ({ children, backgroundColor, display }) => (
  <Container backgroundColor={backgroundColor} display={display}>
    {children}
  </Container>
);

const Container = props => {
  const { backgroundColor, display } = props;

  return (
    <div
      css={{
        display,
        fontSize: '14px',
        alignItems: 'center',
        height: '65px',
        backgroundColor,
        color: 'white',
        padding: '0 3rem',

        button: {
          marginLeft: '1rem',
          minHeight: 0,
          height: '35px',
          padding: '5px 20px'
        }
      }}
      {...props}
    />
  );
};

export default LoadingBar;
