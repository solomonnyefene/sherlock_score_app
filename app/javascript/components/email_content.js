import React from 'react';
import Step from '../features/emails/components/show/step';
import TextEditor from '../features/emails/components/show/content/text_editor';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Section } from '../features/alerts/components/show/step';
import { css } from './styling';
import { mockOptions } from '../features/emails/components/show/content/text_editor.stories';

const EmailContent = ({
  isEdit,
  onUpdateContent,
  onUpdateSubject,
  progress
}) => {
  const [title, setTitle] = React.useState();
  return (
    <Step done={progress} isEdit={isEdit} number={4} title="Content">
      <Section>
        <Wrapper>
          <Sidebar>
            <Line />
            <FontAwesomeIcon icon="plus-circle" color="#acacac" size="2x" />
          </Sidebar>
          <div className="w-4/5">
            <div className="border-t border-l border-r border-solid border-gray-400 p-4">
              <input
                className="w-full"
                onChange={event => {
                  setTitle(event.target.value);
                  onUpdateSubject(event.target.value);
                }}
                placeholder="Subject"
                value={title}
              />
            </div>
            <TextEditor
              dataOptions={mockOptions}
              hasData
              onChange={onUpdateContent}
            />
            <SecondaryText>Add email to sequence (COMING SOON)</SecondaryText>
          </div>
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

const SecondaryText = props => (
  <div
    css={{
      color: '#acacac',
      fontWeight: 'bold',
      marginTop: '1rem',
      marginBottom: '0.8rem'
    }}
    {...props}
  />
);

export default EmailContent;
