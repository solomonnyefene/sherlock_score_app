import React, { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBookAlt } from '@fortawesome/pro-solid-svg-icons';

import Body from 'components/body';
import TitleInfo from './title_info';
import { SectionTitle } from 'features/workflows/components/show/step';
import { css } from 'components/styling';

const Hubspot = ({ isError, setIsError, showPreview, stepData }) => {
  const { action } = stepData;

  useEffect(() => {
    setIsError(!action.value.detail.title);
  }, [stepData, setIsError, action.value.detail.title]);

  return (
    <>
      {!showPreview || isError ? (
        <SectionTitle css={{ padding: 32 }}>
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
              <Row
                css={{
                  borderBottom: '2px solid #dcdcdc',
                  marginBottom: 10,
                  paddingBottom: 10
                }}
              >
                <TitleInfo
                  bold
                  title="Task"
                  info={action.value.detail.title || ''}
                />
              </Row>
              <Row>
                <TitleInfo
                  icon={<Circle />}
                  info="Owner of account"
                  secondary
                  title="Assigned to"
                />
                <TitleInfo secondary title="Due date" info="24 hours later" />
              </Row>
              <Body css={{ marginTop: '1rem' }}>
                {action.value.detail.description || ''}
              </Body>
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
      padding: 32,
      width: '100%',
      boxSizing: 'border-box'
    }}
    {...props}
  />
);

const Content = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column'
    }}
    {...props}
  />
);

const Row = props => (
  <div
    css={{
      display: 'grid',
      gridTemplateColumns: '150px 150px',
      gridColumnGap: 20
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
      marginRight: 10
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
