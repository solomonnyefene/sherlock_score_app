import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import lookup from 'decorators/lookup';

import { numeric, humanize, titleize } from 'util/format';
import to from 'util/to';
import api from 'api';
import Notice from 'components/core/notice';
import Field from './field';
import styles from './tabs.module.scss';

const AccountTab = ({ product, subscription, account }) => {
  const [$name, setName] = useState('');
  const notice = useRef(null);

  useEffect(() => {
    setName(product.get('name') || 'N/A');
  }, [product]);

  const renderCategory = (category, fields) => (
    <div className={styles.category}>
      <h2 className={styles.header}>{category}</h2>
      <ul>
        {fields.map((field) => (
          <Field {...field} />
        ))}
      </ul>
    </div>
  );

  const onSuccess = ({ name }) => {
    product.set('name', name);
    notice.show('Your team name has been updated!', 'success');
  };

  const onFailure = ({ messages }) =>
    notice.show(
      `There was an error saving your team name: ${messages.join(', ')}`,
      'error'
    );

  const handleSave = ({ status, messages, name }) => {
    if (status && status !== 200) {
      return onFailure({ messages });
    }

    onSuccess({ name });
  };

  const updateProduct = async ({ name }) => {
    const [response, err] = await to(
      api.put(`/products/${product.id}`, { name })
    );

    if (!err) {
      const { status, messages } = response;
      handleSave({ status, messages, name });
      setName(name);
    }
  };

  const renderPlanInfo = () => {
    const { status, stripe_plan_id, trial_end } = subscription;

    if (status === 'trialing') {
      const days = moment(trial_end).diff(moment(), 'days');
      return `Trial (${Math.max(days, 0)} days remaining)`;
    }

    return titleize(humanize(stripe_plan_id));
  };

  const companyFields = [
    {
      key: 'team',
      field: 'Team name',
      value: $name,
      isEditable: true,
      onSave: (name) => updateProduct({ name }),
    },
    {
      key: 'owner',
      field: 'Account owners',
      value: product.get('owners').join(', '),
    },
    {
      key: 'created_at',
      field: 'Sign up date',
      value: moment(product.get('created_at')).format('ll'),
    },
  ];

  const usageFields = [
    {
      key: 'plan',
      field: 'Current plan',
      value: renderPlanInfo(),
    },
    {
      key: 'mau',
      field: 'Monthly active users',
      value: `${numeric(account.data.usage.monthly_active_users)} of ${numeric(
        account.data.usage.monthly_active_users_allowed
      )}`,
    },
    {
      key: 'apiKey',
      field: 'API Key',
      value: product.get('km_key') || 'none',
    },
  ];

  return (
    <Container>
      <Notice ref={notice} />
      {renderCategory('Company', companyFields)}
      {renderCategory('Usage', usageFields)}
    </Container>
  );
};

const Container = (props) => (
  <div
    css={{
      background: '#ffffff',
      border: '1px solid #dddddd',
      borderRadius: '5px',
      margin: '25px',
      padding: '20px 50px 50px',
    }}
    {...props}
  />
);

AccountTab.propTypes = {
  product: PropTypes.object.isRequired,
  usage: PropTypes.shape({
    monthly_active_users: PropTypes.number.isRequired,
    monthly_active_users_allowed: PropTypes.number.isRequired,
    scoring_profiles: PropTypes.number.isRequired,
    scoring_profiles_allowed: PropTypes.number.isRequired,
    seats: PropTypes.number.isRequired,
    seats_allowed: PropTypes.number.isRequired,
    custom_segments: PropTypes.number.isRequired,
    custom_segments_allowed: PropTypes.number.isRequired,
  }).isRequired,
};

export default lookup({
  id: 'account',
  loader: 'Loading...',
  path: ({ product }) => `/products/${product.id}/usage`,
})(AccountTab);
