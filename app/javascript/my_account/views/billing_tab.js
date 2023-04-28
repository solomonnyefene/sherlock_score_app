import moment from 'moment';
import React, { useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';

import api from 'api';
import Body from 'components/body';
import Notice from 'components/core/notice';
import Dialog from 'components/dialog';
import Table from 'components/table/simple';
import StripeModal from 'modals/stripe_modal';
import { humanize, numeric, titleize } from 'util/format';
import to from 'util/to';
import Header from '../components/header';

const CANCELLATION_ERROR =
  'There was an error cancelling your account.  Please contact us to resolve this issue.';
const DEFAULT_ERROR =
  'There was a problem updating your card.  Please try again or contact customer success.';
const SUCCESS_MESSAGE = 'Your card has been updated';
const YOU_SURE = 'Are you sure you want to cancel your account?';

const COLUMNS = [
  {
    id: 'date',
    name: 'Date',
  },
  {
    id: 'amount',
    name: 'Amount',
  },
  {
    id: 'status',
    name: 'Status',
  },
];

const BillingTab = ({ subscription, account }) => {
  const [hasConfirmationToRemove, setHasConfirmationToRemove] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const notice = useRef();
  const [updateCustomer] = useMutation((body) =>
    api.put(`/accounts/${account.id}/customer`, body)
  );

  useEffect(() => {
    const fetchData = async () => {
      const [res, err] = await to(api.get(`/accounts/${account.id}/invoices`));
      if (!err) {
        setInvoices(res);
      }
    };

    fetchData();
  }, [account.id]);

  const renderSuccess = (message) => notice.current.show(message, 'success');

  const renderError = (message = DEFAULT_ERROR) =>
    notice.current.show(message, 'error');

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

  const updateCard = (cardToken, coupon) => {
    updateCustomer(
      {
        coupon: coupon,
        last_four: cardToken.card.last4,
        stripe_card_id: cardToken.id,
      },
      {
        onSuccess: () => renderSuccess(SUCCESS_MESSAGE),
        onError: (error) => {
          renderError(error.response.data.messages);
        },
        onSettled: (data, error) => {
          setShowModal(false);
        },
      }
    );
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

  const data = (invoices.status ? [] : invoices).map(
    ({ amount, date, status }) => [
      moment(date).format('ll'),
      `$${numeric(amount / 100)}`,
      status,
    ]
  );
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
      <div className="bg-white border rounded-md border-gray-400 border-solid m-6 p-12 pt-5 pt-5 ">
        <Notice ref={notice} />
        <div className="flex pb-10">
          <div css={{ flexBasis: '50%' }}>
            <h2 className="my-5 text-lg">Current plan</h2>
            <Body>{renderPlanName()}</Body>
            {status === 'active' && (
              <a
                className="cursor-pointer text-sm mt-2 inline-block text-blue-600 underline"
                onClick={() => setHasConfirmationToRemove(true)}
              >
                Cancel my account
              </a>
            )}
          </div>
          <div>
            <h2 className="my-5 text-lg">Credit card</h2>
            <Body>{last_four || ''}</Body>
            {last_four && (
              <a
                className="cursor-pointer text-sm mt-2 inline-block text-blue-600 underline"
                onClick={() => setShowModal(true)}
              >
                Change
              </a>
            )}
          </div>
        </div>
        <div>
          <h2 className="my-5 text-lg">Invoices</h2>
          <Table columns={COLUMNS} data={data} />
          {showModal && renderModal()}
        </div>
      </div>
    </>
  );
};

export default BillingTab;
