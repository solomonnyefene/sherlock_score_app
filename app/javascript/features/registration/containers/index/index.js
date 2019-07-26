import React from 'react';
import PropTypes from 'prop-types';
import { PropTypes as MobxTypes } from 'mobx-react';
import merge from 'lodash/merge';

import { track } from 'util/track';
import { injectStores } from 'lib/stores';
import Index from 'features/registration/components/index';
import Timezone from 'features/registration/components/index/timezone';

const stores = {
  registrationsStore: 'registrationsStore',
};

@injectStores(stores)
class Registration extends React.Component {
  static propTypes = {
    registrationsStore: MobxTypes.observableObject.isRequired,
    timezones: PropTypes.arrayOf(
      PropTypes.shape({
        label: PropTypes.string,
        value: PropTypes.string,
      })
    ).isRequired,
  };

  constructor(props) {
    super(props);

    this.state = {
      step: 'company',
      loading: false,
      finished: false,
      data: {
        role: '',
        company: '',
        timezone: '',
      },
    };
  };

  persistProduct = () => {
    const { data: { timezone } } = this.state;
    const { registrationsStore: { products } } = this.props;

    return products.updateProduct({ timezone });
  };

  persistRegistration = () => {
    const { data: { role, company } } = this.state;
    const { registrationsStore: { registrations } } = this.props;

    return registrations.createRegistration({ role, company });
  };

  handlePersist = () => {
    const {
      user: {
        email,
        name,
        user_role,
        created_at,
        account_id,
        subscription_status,
      },
    } = this.props;

    this.setState({
      loading: true,
    });

    this.persistRegistration()
      .then(() => this.persistProduct())
      .then(() => track('Account sign up', {
        'email': email,
        'name': name,
        'CreatedAt': created_at,
        'User status': subscription_status,
        'Role': user_role,
        'GroupID': account_id,
      }))
      .then(() => this.setState({ finished: true }));
  };

  onSubmitCompany = data => {
    this.setState({
      step: 'timezone',
      data: merge(this.state.data, data),
    });
  };

  onSubmit = data => {
    this.setState({
      data: merge(this.state.data, data),
    }, this.handlePersist);
  };

  render() {
    const {
      step,
      loading,
      finished,
    } = this.state;

    const {
      timezones,
      user: {
        name,
      },
    } = this.props;

    if (step === 'timezone') {
      return (
        <Timezone
          userName={name}
          loading={loading}
          timezones={timezones}
          onSubmit={this.onSubmit}
          openDataModal={finished}
        />
      );
    }

    return (
      <Index
        userName={name}
        onSubmit={this.onSubmitCompany}
      />
    );
  };
}

export default Registration;
