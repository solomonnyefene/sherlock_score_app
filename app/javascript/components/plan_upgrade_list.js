import Body from './body';
import Button from './button_with_icon';
import ButtonGroup from './core/button_group';
import React from 'react';
import Subheading from './subheading';
import Title from './title';
import isEmpty from 'lodash/isEmpty';
import theme from '../theme';

// Public: Display all the plans in a columnar format.
//
//         We want a component that renders a list of plans and allows
//         users to take action, ie. subscribe to a specific plan.
//
//         Separating this into its own component allows us to re-use
//         it across the app.
//
//         We also have a customisable header text and description to
//         give context when this is used within a modal, ie. You have
//         reached your limit for scoring profiles and must upgrade.
//
// description - A String to help give context about why the user needs
//               to upgrade their plan.
// onPress     - A function to run when an upgrade button is pressed.
// plans       - A Map containing a list of plans grouped by their interval,
//               ie. annual or monthly. Each plan should be a Map with the
//               following structure:
//
//               :cost        - A String of the monthly price of the plan.
//               :currentPlan - A Boolean signifying if it is the currently
//                              subscribed plan.
//               :description - A String describing the plan.
//               :features    - An Array of Strings representing the included
//                              features for the plan.
//               :id          - A Number for the ID of the pricing plan as
//                              referenced in our API.
//               :name        - A String for the name of the plan.
//
// Returns React.Node
export const PlanUpgradeList = ({
  description,
  // onPress = () => {},
  plans = new Map(),
  title,
}) => {
  const [interval, setInterval] = React.useState({
    key: 'monthly',
    name: 'Monthly',
  });

  const onPress = (id, name, currentPlan) => {
    if(name === 'Enterprise' && !currentPlan){
      const email = 'sales@sherlockscore.com';
      const subject = 'Quote on an enterprise plan'
      window.location.href = `mailto:${email}?subject=${subject}}`
    };
    // TODO: write upgrade code here
  }
   
  return (
    <>
      <Header>
        <Title center>{title}</Title>
        <Body center>{description}</Body>
        <IntervalSelector interval={interval} setInterval={setInterval} />
      </Header>
      <Plans>
        {!isEmpty(plans) &&
          plans[
            interval.key
          ].map(
            (
              {
                cost,
                current_plan: currentPlan,
                description,
                features,
                id,
                name,
              },
              index
            ) => (
              <Plan
                color={
                  theme.colors.planBackgrounds[index] ||
                  theme.colors.borderColor
                }
                cost={cost}
                current={currentPlan}
                description={description}
                features={features}
                id={id}
                interval={interval}
                key={index}
                name={name}
                onPress={()=>onPress(id, name, currentPlan)}
              />
            )
          )}
      </Plans>
    </>
  );
};

const IntervalSelector = ({ interval, setInterval }) => {
  const options = [
    { key: 'monthly', name: 'Monthly' },
    { key: 'annual', name: 'Annual' },
  ];

  return (
    <ButtonGroup
      buttonSize="medium"
      onClick={(value) => setInterval(value)}
      options={options}
      selected={interval.key}
      type="toggle"
    />
  );
};

const Plan = ({
  color,
  cost,
  current,
  description,
  features = [],
  id,
  interval,
  name,
  onPress,
}) => (
  <PlanContainer color={color}>
    <PlanHeader>
      <Subheading>{name}</Subheading>
      <Pricing>
        {cost}
        {cost.startsWith('$') && <small css={{ fontSize: '1rem' }}>/mo</small>}
      </Pricing>
      {interval.key === 'annual' && (
        <Body center css={{ fontSize: '0.9rem', paddingBottom: '0.5rem' }}>
          Billed annually
        </Body>
      )}
      <Body center>{description}</Body>
      <Button
        css={{ marginTop: 'auto' }}
        disabled={current}
        onClick={() => onPress(id)}
        variant={current ? 'grey' : 'primary'}
      >
        {current
          ? 'Current plan'
          : name === 'Enterprise'
          ? 'Request quote'
          : 'Upgrade'}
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

const Plans = (props) => (
  <div
    css={{
      alignItems: 'start',
      display: 'grid',
      gap: 30,
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      paddingTop: '1rem',
    }}
    {...props}
  />
);

const Header = (props) => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '1rem',
    }}
    {...props}
  />
);

const PlanContainer = (props) => (
  <div
    css={{
      border: `1px solid ${theme.colors.borderColor}`,
      borderTop: `10px solid ${props.color}`,
      display: 'flex',
      flexDirection: 'column',
    }}
    {...props}
  />
);

const PlanHeader = (props) => (
  <div
    css={{
      alignItems: 'center',
      borderBottom: `1px solid ${theme.colors.borderColor}`,
      display: 'flex',
      flexBasis: '17rem',
      flexDirection: 'column',
      marginBottom: '1rem',
      padding: '0 0.7rem 1rem',
    }}
    {...props}
  />
);

const Pricing = (props) => (
  <Title
    css={{
      fontSize: '36px',
      fontWeight: 'normal',
      marginBottom: '1rem',
    }}
    {...props}
  />
);

const FeatureHeader = (props) => (
  <Body center css={{ color: theme.colors.lightText }} strong {...props} />
);

const FeaturesList = (props) => (
  <ul
    css={{
      listStyle: 'none',
      margin: 0,
      padding: 0,
      textAlign: 'center',
    }}
    {...props}
  />
);

const Feature = (props) => (
  <li
    css={{
      borderTop: `1px solid ${theme.colors.borderColor}`,
      padding: '20px 0px',
      margin: '0 30px',

      '&:first-of-type': {
        fontWeight: 'bold',
      },
    }}
    {...props}
  />
);

export default PlanUpgradeList;
