import React, { useState } from 'react';
import Select from 'react-select';

import Button from 'components/button_with_icon';
import SetupOwner from './setup_owner';
import TitleSubtitle from 'components/title_subtitle';
import Table from './table';
import { _css } from 'components/styling';
import traitsStore from 'features/traits/stores/traits';
import { EmailSettingsHeader } from 'components/email_settings_header';

const Index = ({ temporaryTrait = true }) => {
  const [traitValue, setTraitValue] = useState(null);

  const traits = traitsStore.traits.alphabetize;
  const traitOptions = traits.map(({ id, name }) => ({
    value: id,
    label: name,
  }));

  return (
    <>
      <EmailSettingsHeader />
      <Wrapper>
        <Container>
          {!temporaryTrait ? (
            <SetupOwner />
          ) : (
            <>
              <Row>
                <TitleSubtitle
                  title="Owner assignment"
                  subtitle="Automate emails from account owners to recipients"
                  link="/assingment"
                />
                <Button variant="primary">Save changes</Button>
              </Row>
              <Content>
                <Section>
                  <SectionTitle>
                    Which trait is the account owner stored in?
                  </SectionTitle>
                  <Select
                    options={traitOptions}
                    value={traitValue}
                    onChange={setTraitValue}
                    placeholder="select a trait"
                  />
                </Section>
                <Section>
                  <SectionTitle>
                    Assign account owner trait values to Sherlock team members
                  </SectionTitle>
                  <Table data={[]} />
                </Section>
              </Content>
            </>
          )}
        </Container>
      </Wrapper>
    </>
  );
};

const Wrapper = (props) => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width: '100%',
    }}
    {...props}
  />
);

const Container = (props) => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width: '90%',

      ['& > *:not(:first-child)']: {
        margin: '10px 0',
      },
    }}
    {...props}
  />
);

const Row = (props) => (
  <div
    css={{
      width: '100%',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      marginBottom: '20px',
    }}
    {...props}
  />
);

const Content = (props) => (
  <div
    css={{
      display: 'flex',
      boxShadow: '0 4px 3px -3px #acacac',
      border: '1px solid #DCDCDC',
      backgroundColor: '#ffffff',
      padding: '2rem',
      width: '100%',
      alignItems: 'flex-start',
      justifyContent: 'space-between',

      ['& > :first-child']: {
        width: '30%',
      },

      ['& > :nth-child(2)']: {
        width: '65%',
      },
    }}
    {...props}
  />
);

const Section = (props) => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
    }}
    {...props}
  />
);

const SectionTitle = (props) => (
  <span
    css={{ fontSize: '14px', fontWeight: 'bold', margin: '20px 0' }}
    {...props}
  />
);

export default Index;
