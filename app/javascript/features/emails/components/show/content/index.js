import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlusCircle } from '@fortawesome/pro-solid-svg-icons';
import Step from 'features/emails/components/show/step';
import { css } from 'components/styling';
import { Section } from 'features/alerts/components/show/step';
import TextEditor from './text_editor';

const mockOptions = [
  {
    key: 0,
    label: 'User name'
  },
  {
    key: 1,
    label: 'Incomplete activation tasks'
  }
];

const Content = ({ stepProgress, isEdit }) => {
  return (
    <Step number={4} title="Content" done={stepProgress.value} isEdit={isEdit}>
      <Section>
        <Wrapper>
          <Sidebar>
            <Line />
            <FontAwesomeIcon icon={faPlusCircle} color="#acacac" size="2x" />
          </Sidebar>
          <EditorContainer>
            <TextEditor
              placeholder="Email Title"
              hasData
              dataOptions={mockOptions}
            />
            <SecondaryText>Add email to sequence (COMING SOON)</SecondaryText>
          </EditorContainer>
        </Wrapper>
      </Section>
    </Step>
  );
};

const Wrapper = props => (
  <div
    css={{
      display: 'flex',
      minHeight: '450px'
    }}
    {...props}
  />
);

const Sidebar = props => (
  <div
    css={css`
      position: relative;
      padding: 5px 0px;
      margin-right: 30px;
      display: flex;
      flex-direction: column;
      align-items: center;

      :after {
        content: '';
        position: absolute;
        height: 0px;
        width: 0px;
        border: 5px solid #000000;
        border-radius: 50%;
        top: -7.5px;
      }
    `}
    {...props}
  />
);

const Line = props => (
  <div
    css={{
      backgroundColor: '#dddddd',
      width: '2px',
      height: '100%'
    }}
    {...props}
  />
);

const EditorContainer = props => (
  <div
    css={css`
      width: 80%;

      > div:first-child {
        margin-bottom: 4rem;
      }
    `}
    {...props}
  />
);

const SecondaryText = props => (
  <div
    css={{
      color: '#acacac',
      fontWeight: 'bold',
      marginBottom: '0.8rem'
    }}
    {...props}
  />
);

export default Content;
