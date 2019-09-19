import Body from 'components/body';
import Dialog from 'components/dialog';
import Field from './field';
import Notice from 'components/core/notice';
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import StripeModal from 'modals/stripe_modal';
import Table from 'components/table/simple';
import moment from 'moment';
import styles from './tabs.module.scss';
import { humanize, numeric, titleize } from 'util/format';
import { put, destroy } from 'util/request_helpers';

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

class BillingTab extends Component {
  state = {
    hasConfirmationToRemove: false,
    showModal: false
  };

  static propTypes = {
    invoices: PropTypes.array.isRequired
  };

  static contextTypes = {
    account: PropTypes.shape({
      id: PropTypes.number.isRequired
    }).isRequired,
    subscription: PropTypes.shape({
      status: PropTypes.string.isRequired,
      last_four: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  };

  _showModal() {
    this.setState({ showModal: true });
  }

  _hideModal() {
    this.setState({ showModal: false });
  }

  _handleSubmit(cardToken, coupon) {
    if (cardToken.error) {
      this._renderError(cardToken.error);
      this._hideModal();
    } else {
      this._updateCard(cardToken, coupon);
    }
  }

  _updateCard(cardToken, coupon) {
    const { account } = this.context;
    const params = {
      coupon: coupon,
      last_four: cardToken.card.last4,
      stripe_card_id: cardToken.id
    };

    return put(`/accounts/${account.id}/customer`, params, resp => {
      resp.status === 200
        ? this._renderSuccess(SUCCESS_MESSAGE)
        : this._renderError();
      this._hideModal();
    });
  }

  _cancelAccount() {
    const { account } = this.context;
    const { hasConfirmationToRemove } = this.state;

    if (hasConfirmationToRemove) {
      analytics.track('Cancelled');

      destroy(`/accounts/${account.id}/subscription`).catch(() => {
        this._renderError(CANCELLATION_ERROR);
      });
    }
  }

  _renderSuccess(message) {
    this._notice.show(message, 'success');
  }

  _renderError(message = DEFAULT_ERROR) {
    this._notice.show(message, 'error');
  }

  _renderModal() {
    return (
      <StripeModal
        onClose={() => this._hideModal()}
        onSubmit={(cardToken, coupon) => this._handleSubmit(cardToken, coupon)}
      />
    );
  }

  _renderPlanName() {
    const { status, stripe_plan_id } = this.context.subscription;

    return status === 'trialing' ? 'Trial' : titleize(humanize(stripe_plan_id));
  }

  render() {
    const { showModal, hasConfirmationToRemove } = this.state;
    const { last_four, status } = this.context.subscription;
    const { invoices } = this.props;
    const data = (invoices.status ? [] : invoices).map(
      ({ amount, date, status }) => [
        moment(date).format('ll'),
        `$${numeric(amount / 100)}`,
        status
      ]
    );

    return (
      <>
        <Dialog
          message={YOU_SURE}
          onConfirm={() => this._cancelAccount()}
          onClose={() =>
            this.setState({
              hasConfirmationToRemove: false
            })
          }
          opened={hasConfirmationToRemove}
          title="Confirm"
        />
        <Container>
          <Notice ref={notice => (this._notice = notice)} />
          <Row>
            <div css={{ flexBasis: '50%' }}>
              <Header>Current plan</Header>
              <Body>{this._renderPlanName()}</Body>
              {status === 'active' && (
                <Link
                  onClick={event =>
                    this.setState({ hasConfirmationToRemove: true })
                  }
                >
                  Cancel my account
                </Link>
              )}
            </div>
            <div>
              <Header>Credit card</Header>
              <Body>
                {last_four || ''}
              </Body>
              {last_four && (
                <Link onClick={() => this._showModal()}>change</Link>
              )}
            </div>
          </Row>
          <div>
            <Header>Invoices</Header>
            <Table columns={COLUMNS} data={data} />
            {showModal && this._renderModal()}
          </div>
        </Container>
      </>
    );
  }
}

const Container = props => <div className={styles.container} {...props} />;

const Header = props => <h2 className={styles.header} {...props} />;

const Row = props => (
  <div
    css={{ display: 'flex', flexDirection: 'row', paddingBottom: 40 }}
    {...props}
  />
);

const Link = props => <a css={{ cursor: 'pointer', fontSize: 14 }} {...props} />;

export default BillingTab;
