import React from 'react';

const Card = ({ emoji, title, text, linkLabel, link }) => (
  <Container>
    <EmojiContainer>{emoji}</EmojiContainer>
    <Title>{title}</Title>
    <Text>{text}</Text>
    <Link href={link}>{linkLabel}</Link>
  </Container>
);

const Container = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 4px 3px -3px #acacac',
      border: '1px solid #DCDCDC',
      backgroundColor: '#ffffff',
      padding: '2rem',
      width: '350px',
      height: '180px',
      alignItems: 'flex-start'
    }}
    {...props}
  />
);

const EmojiContainer = props => (
  <span
    css={{
      fontSize: '40px'
    }}
    {...props}
  />
);

const Title = props => (
  <span
    css={{
      fontSize: '18px',
      fontWeight: 'bold',
      margin: '20px 0 10px'
    }}
    {...props}
  />
);

const Text = props => (
  <p
    css={{
      fontSize: '14px',
      marginBottom: '20px',
      lineHeight: '1.5rem',
      height: '3rem'
    }}
    {...props}
  />
);

const Link = props => (
  <a
    css={{ fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}
    {...props}
  />
);

export default Card;
