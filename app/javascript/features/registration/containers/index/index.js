import React from 'react';
import merge from 'lodash/merge';

import { injectStores } from 'lib/stores';
import Index from 'features/registration/components/index';
import Timezone from 'features/registration/components/index/timezone';

const stores = {
  registrationsStore: 'registrationsStore',
};

@injectStores(stores)
class Registration extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      step: 'company',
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
    this.persistRegistration().then(() => {
      return this.persistProduct();
    });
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
    const { step } = this.state;
    const { timezones } = this.props;

    if (step === 'timezone') {
      return (
        <Timezone
          timezones={timezones}
          onSubmit={this.onSubmit}
        />
      );
    }

    return (
      <Index onSubmit={this.onSubmitCompany} />
    );
  };
}

export default Registration;
