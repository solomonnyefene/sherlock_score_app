import React, { useState, useEffect, useRef } from 'react';
import ButtonGroup from 'components/core/button_group';
import StripeModal from 'modals/stripe_modal';
import Header from '../components/header';
import Notice from 'components/core/notice';
import { fetchPlans } from '../../lib/plans';
import api from 'api';

/**
 * For new accounts that don't have card information on file, selecting a plan
 * needs to prompt for their card information.  This we send to Stripe directly,
 * and Stripe returns to us a token signifying their card (`stripe_card_id`).
 * We can then send this card token to our server, where we will create a
 * customer with Stripe. Stripe, in turn, returns a customer ID
 * (`stripe_customer_id`) that we can use to create a subscription with Stripe.
 * Once created, we also store the subscription ID (`stripe_subscription_id`)
 * as well as the subscription item id (`stripe_subscription_item_id`), which
 * refers to the plan (`stripe_plan_id`).
 *
 * For existing accounts, we only need update the subscription item to the new
 * plan ID (`stripe_plan_id`).
 **/

const DEFAULT_ERROR =
  'There was an error processing your payment information. Please try again or contact customer support.';

const OPTIONS = [
  { key: 'monthly', name: 'Monthly' },
  { key: 'annual', name: 'Annually' }
];

const planColors = {
  Watson: '#4a90e1',
  Mycroft: '#AC59BF',
  Sherlock: '#E6455A'
};

const PlansTab = props => {
  const [selected, setSelected] = useState(OPTIONS[0]);
  const [showModal, setShowModal] = useState(false);
  const [planId, setPlanId] = useState(null);
  const [plans, setPlans] = useState({ annual: [], monthly: [] });
  const noticeRef = useRef(null);

  useEffect(() => {
    const getPlans = async () => {
      const plans = await fetchPlans();
      setPlans({ ...plans });
    };
    getPlans();
  }, []);

  const upgradePlan = planId => {
    const { subscription: { status = 'trialing' } = {} } = props;

    if (status === 'trialing') {
      openModal(planId);
    } else {
      updateSubscription(planId);
    }
  };

  const createCustomer = cardToken => {
    const { account } = props;
    const params = {
      stripe_card_id: cardToken.id,
      last_four: cardToken.card.last4
    };

    return api.post(`/accounts/${account.id}/customer`, params);
  };

  const createSubscription = coupon => {
    const { account } = props;

    if (planId) {
      api
        .post(`/accounts/${account.id}/subscription`, {
          plan_id: planId,
          coupon: coupon
        })
        .then(({ status }) => {
          if (status === 200) {
            const plan = plans[selected.key].find(
              plan => plan.stripe_plan_id === planId
            );
            analytics.track('Upgraded to paid', {
              'Plan name': plan.name,
              Interval: plan.period,
              MRR: plan.cost
            });
            renderSuccess('Account updated!');
            setTimeout(() => window.location.reload(), 1000); // :(
          } else {
            renderError();
          }
          closeModal();
        });
    }
  };

  const updateSubscription = planId => {
    const { account } = props;

    if (planId) {
      api
        .put(`/accounts/${account.id}/subscription`, {
          plan_id: planId
        })
        .then(({ status }) => {
          status === 200 ? renderSuccess('Account updated!') : renderError();
          closeModal();
        });
    }
  };

  const openModal = planId => {
    setShowModal(true);
    setPlanId(planId);
  };

  const closeModal = () => {
    setShowModal(false);
    setPlanId(null);
  };

  const handleSubmit = (cardToken = {}, coupon) => {
    if (cardToken.error) {
      renderError();
    } else {
      createCustomer(cardToken).then(
        () => createSubscription(coupon),
        () => renderError()
      );
    }
  };

  const renderSuccess = message => {
    noticeRef.current.show(message, 'success');
  };

  const renderError = (message = DEFAULT_ERROR) => {
    noticeRef.current.show(message, 'error');
  };

  const renderModal = () => {
    return (
      <StripeModal
        onClose={() => closeModal()}
        onSubmit={(cardToken, coupon) => handleSubmit(cardToken, coupon)}
      />
    );
  };

  const renderTile = ({
    cost,
    currentPlanId,
    features,
    name,
    period,
    stripe_plan_id
  }) => {
    return (
      <Tile key={name}>
        <PlanName background={planColors[name]}>{name}</PlanName>
        <Price>{cost}</Price>
        <Tiny>per {period}</Tiny>
        <Features>
          {features.map((feature, index) => (
            <Feature key={index}>{feature}</Feature>
          ))}
          <li>
            {currentPlanId === stripe_plan_id ? (
              <PrimaryButton css={{ backgroundColor: '#aaa' }}>
                Current Plan
              </PrimaryButton>
            ) : (
              <PrimaryButton onClick={() => upgradePlan(stripe_plan_id)}>
                Choose plan
              </PrimaryButton>
            )}
          </li>
        </Features>
      </Tile>
    );
  };

  const availablePlans = plans[selected.key];

  return (
    <>
      {!props.headerless && <Header />}
      <Container>
        <Notice ref={noticeRef} />
        <Center>
          <ButtonContainer>
            <ButtonGroup
              type="toggle"
              buttonSize="medium"
              options={OPTIONS}
              selected={selected.key}
              onClick={newValue => setSelected(newValue)}
            />
          </ButtonContainer>
          <Tiles>
            {availablePlans.map(plan =>
              renderTile({
                currentPlanId: props.subscription.stripe_plan_id,
                ...plan
              })
            )}
          </Tiles>
        </Center>
        {showModal && renderModal()}
      </Container>
    </>
  );
};

const Container = props => (
  <div
    css={{
      background: '#fff',
      border: '1px solid #dddddd',
      borderRadius: '5px',
      margin: '25px',
      padding: '20px 50px 50px',
      '&.noPadding': {
        padding: '0 !important'
      }
    }}
    {...props}
  />
);

const Center = props => <div css={{ textAlign: 'center' }} {...props} />;

const ButtonContainer = props => (
  <div css={{ paddingTop: '50px' }} {...props} />
);

const Tiles = props => <ul css={{ marginTop: '20px' }} {...props} />;

const Tile = props => (
  <div
    css={{
      margin: '0 10px',
      padding: '0 0 20px',
      display: 'inline-block',
      width: '250px',
      border: '1px solid #dddddd',
      verticalAlign: 'top',
      borderRadius: '4px'
    }}
    {...props}
  />
);
const PlanName = props => (
  <p
    css={{
      padding: '10px',
      color: '#fff',
      backgroundColor: props.background || '#fff'
    }}
    {...props}
  />
);
const Price = props => (
  <h2
    css={{
      marginTop: '20px',
      fontWeight: 'bold',
      fontSize: '2em'
    }}
    {...props}
  />
);
const Tiny = props => (
  <h2
    css={{
      fontSize: '0.7em',
      fontWeight: 'normal',
      marginBottom: '20px'
    }}
    {...props}
  />
);
const Features = props => (
  <ul
    css={{
      borderTop: '1px solid #dddddd',
      padding: '10px 20px'
    }}
    {...props}
  />
);
const Feature = props => <li css={{ lineHeight: '1.7em' }} {...props} />;
const PrimaryButton = props => (
  <button
    css={{
      padding: '10px 15px',
      borderRadius: '4px',
      border: '1px solid #dddddd',
      marginTop: '10px',
      cursor: 'pointer',
      backgroundColor: '#5ec29f',
      color: '#ffffff',
      width: '100%'
    }}
    {...props}
  />
);

export default PlansTab;
