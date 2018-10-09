import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import Header from 'features/settings/components/header';
import Mapping from 'features/settings/components/mapping';

const stores = {
  scoresStore: 'scoresStore',
  traitsStore: 'traitsStore',
};

@injectStores(stores)
@observer
class AccountSettings extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
  };

  state = {
    loading: false,
    error: null,
  };

  render () {
    // const { scoresStore, id, history, product } = this.props;
    // const { loading, error } = this.state;
    // const score = scoresStore.scores.get(id);

    // if (!score) {
    //   return null;
    // }

    return (
      <Header>
        <Mapping />
      </Header>
    );
  }
}

export default AccountSettings;
