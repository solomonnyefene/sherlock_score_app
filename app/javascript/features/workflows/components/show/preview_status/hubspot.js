import React, { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBookAlt } from '@fortawesome/pro-solid-svg-icons';

import { SectionTitle } from 'features/workflows/components/show/step';
import TitleInfo from './title_info';
import { css } from 'components/styling';

const Hubspot = ({ stepData, setIsError, showPreview, isError }) => {
  useEffect(() => {
    setIsError(!stepData.title);
  }, [stepData, setIsError]);

  return (
    <>
      {!showPreview || isError ? (
        <SectionTitle css={{ padding: '32px' }}>
          Almost there! Finish configuring your workflow.
        </SectionTitle>
      ) : (
        <div>
          <SectionTitle>Hubspot task Preview</SectionTitle>
          <Container>
            <Icon>
              <FontAwesomeIcon icon={faBookAlt} />
            </Icon>
            <Content>
              <Row>
                <TitleInfo bold title="Task" info={stepData.title} />
                <TitleInfo title="Type" info={stepData.type} />
              </Row>
              <Row>
                <TitleInfo
                  secondary
                  icon={<Circle />}
                  title="Assigned to"
                  info="Owner of account"
                />
                <TitleInfo secondary title="Due date" info="24 hours later" />
              </Row>
              <Notes>{stepData.notes}</Notes>
            </Content>
          </Container>
        </div>
      )}
    </>
  );
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      boxShadow: '0 4px 3px -3px #acacac',
      border: '1px solid #DCDCDC',
      backgroundColor: '#ffffff',
      padding: '32px',
      width: '100%',
      boxSizing: 'border-box'
    }}
    {...props}
  />
);

const Content = props => (
  <div
    css={css`
      display: flex;
      flex-direction: column;

      > div:first-child {
        margin-bottom: 10px;
        padding-bottom: 10px;
        border-bottom: 2px solid #dcdcdc;
      }
    `}
    {...props}
  />
);

const Row = props => (
  <div
    css={{
      display: 'grid',
      gridTemplateColumns: '150px 150px',
      gridColumnGap: '20px'
    }}
    {...props}
  />
);

const Icon = props => (
  <div
    css={{
      display: 'flex',
      height: '100%',
      alignItems: 'flex-start',
      marginRight: '10px'
    }}
    {...props}
  />
);

const Notes = props => (
  <p
    css={{
      fontSize: '14px',
      marginTop: '15px'
    }}
    {...props}
  />
);

const Circle = props => (
  <div
    css={{
      display: 'inline-block',
      borderRadius: '50%',
      height: '20px',
      width: '20px',
      backgroundColor: '#F2E335',
      marginRight: '5px'
    }}
    {...props}
  />
);

export default Hubspot;
