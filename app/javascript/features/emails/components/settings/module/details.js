import React, { useState, useEffect } from 'react';

import { injectStores } from 'lib/stores';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import { _css } from 'components/styling';
import Humanize from 'features/humanize/components/activation_criteria';
import Card from './card';
import TitleSubtitle from './title_subtitle';

const stores = {
  activationsStore: 'activationsStore',
  scoresStore: 'scoresStore'
};

const Index = ({
  activationsStore: { activations },
  scoresStore: { currentScoreId }
}) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    activations.loadActivations(currentScoreId).then(response => {
      const { steps } = response.find(item => item.scope === 'account');
      const mappedSteps = steps.map((item, index) => ({
        ...item,
        position: index
      }));

      setData(mappedSteps);
    });
  }, [currentScoreId, activations]);

  const links = [
    {
      label: 'Owner Assignment',
      to: `/emails/settings/assignment`
    },
    {
      label: 'Dynamic Email Modules',
      to: `/emails/settings/modules`
    }
  ];

  return (
    <>
      <PageHeader
        title={<PageTitle value="Email settings" />}
        showNavigation
        links={links}
      />
      <Wrapper>
        <Container>
          <Row>
            <TitleSubtitle
              title="Dynamic email modules"
              moduleName="Increase activation rate"
              subtitle="Include a helpful message to people who haven't met activation conditions"
              link="/"
            />
            <Button varienty="primary">Save changes</Button>
          </Row>
          <Content>
            <Section>
              <SectionTitle>
                Select the activation conditions you'd like to help recipients
                meet
              </SectionTitle>
              <CardContainer>
                {data &&
                  data.map(item => (
                    <Card title={<Humanize value={item} scope={'account'} />} />
                  ))}
              </CardContainer>
            </Section>
            <Section>
              <SectionTitle>Email Preview</SectionTitle>
            </Section>
          </Content>
        </Container>
      </Wrapper>
    </>
  );
};

const Wrapper = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width: '100%'
    }}
    {...props}
  />
);

const Container = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width: '90%',

      ['& > *:not(:first-child)']: {
        margin: '10px 0'
      }
    }}
    {...props}
  />
);

const CardContainer = props => (
  <div
    css={{
      ['& > *']: {
        margin: '1rem 0'
      }
    }}
    {...props}
  />
);

const Row = props => (
  <div
    css={{
      width: '100%',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      marginBottom: '20px'
    }}
    {...props}
  />
);

const Content = props => (
  <div
    css={{
      display: 'flex',
      boxShadow: '0 4px 3px -3px #acacac',
      border: '1px solid #DCDCDC',
      backgroundColor: '#ffffff',

      width: '100%',
      alignItems: 'flex-start',
      justifyContent: 'space-between',

      ['& > :first-child']: {
        width: '65%',
        border: '0px solid #DCDCDC',
        borderRightWidth: '1px'
      },

      ['& > :nth-child(2)']: {
        width: '25%'
      }
    }}
    {...props}
  />
);

const Section = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
      boxSizing: 'border-box',
      padding: '0 2rem'
    }}
    {...props}
  />
);

const SectionTitle = props => (
  <span
    css={{ fontSize: '14px', fontWeight: 'bold', margin: '20px 0' }}
    {...props}
  />
);

export default injectStores(stores)(Index);
