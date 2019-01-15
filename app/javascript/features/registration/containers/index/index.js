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

  persistRegistration = () => {
    const { role, company } = this.state.data;
    const { registrationsStore } = this.props;

    registrationsStore.registrations.createRegistration({
      role,
      company,
    });
  };

  onSubmitCompany = data => {
    this.setState({
      step: 'timezone',
      data: merge(this.state.data, data),
    });
  };

  render() {
    const { step } = this.state;
    const { timezones } = this.props;

    if (step === 'timezone') {
      return <Timezone timezones={timezones} />;
    }

    return (
      <Index onSubmit={this.onSubmitCompany} />
    );
  };
}

export default Registration;
