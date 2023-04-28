import React, { useEffect, useRef, useState } from 'react';

import api from 'api';
import Notice from 'components/core/notice';
import { Elements, StripeProvider } from 'react-stripe-elements';
import PlanUpgradeList from '../../components/plan_upgrade_list';
import { fetchPlans } from '../../lib/plans';
import CheckoutForm from '../../views/stripe/checkout_form';
import Header from '../components/header';

/**
 * For new accounts that don't have card information on file, selecting a plan
 * needs to prompt for their card information.  This we send to Stripe directly,
 * and Stripe returns to us a token signifying their card (`stripe_card_id`).
 * We can then send this card token to our server, where we will create a
 * customer with Stripe. Stripe, in turn, returns a customer ID
 * (`stripe_customer_id`) that we can use to create a subscription with Stripe.
 *
 * For existing accounts, we only need update the subscription item to the new
 * plan ID.
 **/

const DEFAULT_ERROR =
  'There was an error processing your payment information. Please try again or contact customer support.';

const PlansTab = ({
  account,
  borderless = false,
  description,
  headerless,
  onClose = () => {},
  subscription: { status = 'trialing' } = {},
  title,
}) => {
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

  const upgradePlan = (planId) => {
    const plan = Object.values(plans)
      .flat()
      .find((plan) => plan.id === planId);
    if (plan.name === 'Enterprise') {
      analytics.track('Upgrade requested', {
        'Plan name': plan.name,
        Interval: plan.interval,
      });
      window.Intercom &&
        window.Intercom(
          'showNewMessage',
          "Hi, I'm interested in upgrading to the Enterprise plan"
        );
    } else {
      if (status === 'trialing') {
        openModal(planId);
      } else {
        updateSubscription(planId);
      }
    }
  };

  const createCustomer = (cardToken) => {
    const params = {
      stripe_card_id: cardToken.id,
      last_four: cardToken.card.last4,
    };

    return api.post(`/accounts/${account.id}/customer`, params);
  };

  const createSubscription = (coupon) => {
    if (planId) {
      api
        .post(`/accounts/${account.id}/subscription`, {
          coupon: coupon,
          plan_id: planId,
        })
        .then(({ status }) => {
          if (status === 200) {
            const plan = Object.values(plans)
              .flat()
              .find((plan) => plan.id === planId);
            analytics.track('Upgraded to paid', {
              'Plan name': plan.name,
              Interval: plan.interval,
              MRR: plan.cost,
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

  const updateSubscription = (planId) => {
    if (planId) {
      api
        .put(`/accounts/${account.id}/subscription`, {
          plan_id: planId,
        })
        .then(({ status }) => {
          status === 200 ? renderSuccess('Account updated!') : renderError();
          closeModal();
          setTimeout(() => window.location.reload(), 1000); // :(
        });
    }
  };

  const openModal = (planId) => {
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

  const renderSuccess = (message) => {
    noticeRef.current.show(message, 'success');
  };

  const renderError = (message = DEFAULT_ERROR) => {
    noticeRef.current.show(message, 'error');
  };

  return (
    <>
      {!headerless && <Header />}
      <Container borderless={borderless}>
        <Notice ref={noticeRef} />
        {showModal ? (
          <StripeProvider apiKey={window.Score.stripe_publishable_api_key}>
            <Elements>
              <CheckoutForm
                onSubmit={(cardToken, coupon) =>
                  handleSubmit(cardToken, coupon)
                }
              />
            </Elements>
          </StripeProvider>
        ) : (
          <PlanUpgradeList
            description={description}
            onPress={(id) => upgradePlan(id)}
            plans={plans}
            title={title}
          />
        )}
      </Container>
    </>
  );
};

const Container = (props) => (
  <div
    css={[
      !props.borderless && {
        background: '#fff',
        border: '1px solid #dddddd',
        borderRadius: '5px',
        margin: '25px',
        padding: '20px 50px 50px',

        '&.noPadding': {
          padding: '0 !important',
        },
      },
    ]}
    {...props}
  />
);

export default PlansTab;
