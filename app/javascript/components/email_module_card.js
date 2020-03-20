import React, { useState } from 'react';
import Toggle from 'react-toggle';
import TextEditor from 'features/emails/components/show/content/text_editor';

const Card = ({ title, onContentChange }) => {
  const [opened, setOpened] = useState(false);
  const handleChange = content => onContentChange(content);

  return (
    <Container>
      <Title>
        <Toggle onChange={() => setOpened(!opened)} />
        {title}
      </Title>
      {opened && (
        <Content>
          <span>
            Show this message if an account had NOT met the activation condition
          </span>
          <TextEditor noTitle onChange={handleChange} />
        </Content>
      )}
    </Container>
  );
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      border: '1px solid #dddddd',
      justifyContent: 'space-between',
      boxShadow: '0 4px 3px -3px #acacac'
    }}
    {...props}
  />
);

const Content = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      borderTop: '1px solid #dddddd',
      padding: '1.5rem',
      justifyContent: 'space-between',

      ['& > :first-child']: {
        marginBottom: '1rem',
        alignSelf: 'flex-start'
      },

      ['& > :nth-child(2)']: {
        width: '100%',
        ['& > :first-child']: {
          minHeight: 'auto'
        }
      }
    }}
    {...props}
  />
);

const Title = props => (
  <div
    css={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      padding: '1.5rem',

      ['& > :first-child']: {
        marginRight: '1rem'
      }
    }}
    {...props}
  />
);

export default Card;
