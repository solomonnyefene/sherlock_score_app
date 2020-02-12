import Body from './body';
import Button from './button_with_icon';
import React from 'react';
import Subheading from './subheading';
import Title from './title';
import theme from '../theme';

export const PlanUpgradeList = ({ description, plans = [], title }) => (
  <>
    <Header>
      <Title center>{title}</Title>
      <Body center>{description}</Body>
    </Header>
    <Plans>
      {plans.map(
        ({ cost, currentPlan, description, features, id, name }, index) => (
          <Plan
            color={
              theme.colors.planBackgrounds[index] || theme.colors.borderColor
            }
            current={currentPlan}
            description={description}
            features={features}
            key={index}
            name={name}
            price={cost}
          />
        )
      )}
    </Plans>
  </>
);

const Plan = ({ color, current, description, features = [], name, price }) => (
  <PlanContainer color={color}>
    <PlanHeader>
      <Subheading>{name}</Subheading>
      <Pricing>
        {price}
        {price.startsWith('$') && <small css={{ fontSize: '1rem' }}>/mo</small>}
      </Pricing>
      <Body center>{description}</Body>
      <Button
        css={{ marginTop: 'auto' }}
        disabled={current}
        varienty={current ? 'grey' : 'primary'}
      >
        {current ? 'Current plan' : 'Upgrade'}
      </Button>
    </PlanHeader>
    <FeatureHeader>FEATURING</FeatureHeader>
    <FeaturesList>
      {features.map((feature, index) => (
        <Feature key={`feature-${index}`}>{feature}</Feature>
      ))}
    </FeaturesList>
  </PlanContainer>
);

const Plans = props => (
  <div
    css={{
      alignItems: 'start',
      display: 'grid',
      gap: 30,
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      paddingTop: '1rem'
    }}
    {...props}
  />
);

const Header = props => <div css={{ padding: '1rem' }} {...props} />;

const PlanContainer = props => (
  <div
    css={{
      border: `1px solid ${theme.colors.borderColor}`,
      borderTop: `10px solid ${props.color}`,
      display: 'flex',
      flexDirection: 'column'
    }}
    {...props}
  />
);

const PlanHeader = props => (
  <div
    css={{
      alignItems: 'center',
      borderBottom: `1px solid ${theme.colors.borderColor}`,
      display: 'flex',
      flexBasis: '15rem',
      flexDirection: 'column',
      marginBottom: '1rem',
      padding: '0 0.7rem 1rem'
    }}
    {...props}
  />
);

const Pricing = props => (
  <Title
    css={{
      fontSize: '36px',
      fontWeight: 'normal',
      marginBottom: '1rem'
    }}
    {...props}
  />
);

const FeatureHeader = props => (
  <Body center css={{ color: theme.colors.lightText }} strong {...props} />
);

const FeaturesList = props => (
  <ul
    css={{
      listStyle: 'none',
      margin: 0,
      padding: 0,
      textAlign: 'center'
    }}
    {...props}
  />
);

const Feature = props => (
  <li
    css={{
      borderTop: `1px solid ${theme.colors.borderColor}`,
      padding: '20px 0px',
      margin: '0 30px',

      '&:first-of-type': {
        fontWeight: 'bold'
      }
    }}
    {...props}
  />
);

export default PlanUpgradeList;
