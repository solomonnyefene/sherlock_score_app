import React, { useState, useEffect, useRef } from 'react';
import moment from 'moment';

import Header from '../components/header';
import Body from 'components/body';
import Dialog from 'components/dialog';
import Notice from 'components/core/notice';
import StripeModal from 'modals/stripe_modal';
import Table from 'components/table/simple';
import { humanize, numeric, titleize } from 'util/format';
import to from 'util/to';
import api from 'api';

const CANCELLATION_ERROR =
  'There was an error cancelling your account.  Please contact us to resolve this issue.';
const DEFAULT_ERROR =
  'There was a problem updating your card.  Please try again or contact customer success.';
const SUCCESS_MESSAGE = 'Your card has been updated';
const YOU_SURE = 'Are you sure you want to cancel your account?';

const COLUMNS = [
  {
    id: 'date',
    name: 'Date'
  },
  {
    id: 'amount',
    name: 'Amount'
  },
  {
    id: 'status',
    name: 'Status'
  }
];

const BillingTab = ({ subscription, account }) => {
  const [hasConfirmationToRemove, setHasConfirmationToRemove] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const notice = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      const [res, err] = await to(api.get(`/accounts/${account.id}/invoices`));
      if (!err) {
        setInvoices(res);
      }
    };

    fetchData();
  }, [account.id]);

  const renderSuccess = message => notice.show(message, 'success');

  const renderError = (message = DEFAULT_ERROR) =>
    notice.show(message, 'error');

  const cancelAccount = async () => {
    if (hasConfirmationToRemove) {
      analytics.track('Cancelled');

      const [, err] = await to(
        api.delete(`/accounts/${account.id}/subscription`)
      );

      if (err) {
        renderError(CANCELLATION_ERROR);
      }
    }
  };

  const renderPlanName = () => {
    const { status, stripe_plan_id } = subscription;

    return status === 'trialing' ? 'Trial' : titleize(humanize(stripe_plan_id));
  };

  const updateCard = async (cardToken, coupon) => {
    const [res] = await to(
      api.put(`/accounts/${account.id}/customer`, {
        coupon: coupon,
        last_four: cardToken.card.last4,
        stripe_card_id: cardToken.id
      })
    );
    setShowModal(false);

    if (res.status === 200) {
      return renderSuccess(SUCCESS_MESSAGE);
    }
    renderError();
  };

  const handleSubmit = (cardToken, coupon) => {
    if (cardToken.error) {
      renderError(cardToken.error);
      return setShowModal(false);
    }

    updateCard(cardToken, coupon);
  };

  const renderModal = () => {
    return (
      <StripeModal
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
      />
    );
  };

  const { last_four, status } = subscription;

  const data = (invoices.status
    ? []
    : invoices
  ).map(({ amount, date, status }) => [
    moment(date).format('ll'),
    `$${numeric(amount / 100)}`,
    status
  ]);

  return (
    <>
      <Header />
      <Dialog
        message={YOU_SURE}
        onConfirm={cancelAccount}
        onClose={() => setHasConfirmationToRemove(false)}
        opened={hasConfirmationToRemove}
        title="Confirm"
      />
      <Container>
        <Notice ref={notice} />
        <Row>
          <div css={{ flexBasis: '50%' }}>
            <Heading>Current plan</Heading>
            <Body>{renderPlanName()}</Body>
            {status === 'active' && (
              <Link onClick={() => setHasConfirmationToRemove(true)}>
                Cancel my account
              </Link>
            )}
          </div>
          <div>
            <Heading>Credit card</Heading>
            <Body>{last_four || ''}</Body>
            {last_four && (
              <Link onClick={() => setShowModal(true)}>change</Link>
            )}
          </div>
        </Row>
        <div>
          <Heading>Invoices</Heading>
          <Table columns={COLUMNS} data={data} />
          {showModal && renderModal()}
        </div>
      </Container>
    </>
  );
};

const Container = props => (
  <div
    css={{
      background: '#ffffff',
      border: '1px solid #dddddd',
      borderRadius: '5px',
      margin: '25px',
      padding: '20px 50px 50px'
    }}
    {...props}
  />
);

const Heading = props => (
  <h2
    css={{
      margin: '20px 0',
      fontSize: '1.2em'
    }}
    {...props}
  />
);

const Row = props => (
  <div
    css={{ display: 'flex', flexDirection: 'row', paddingBottom: 40 }}
    {...props}
  />
);

const Link = props => (
  <a
    css={{
      cursor: 'pointer',
      fontSize: 14,
      color: '#053170',
      display: 'inline-block',
      marginTop: '0.5rem'
    }}
    {...props}
  />
);

export default BillingTab;
