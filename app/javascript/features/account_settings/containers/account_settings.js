import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, omitBy, isNil, get } from 'lodash';
import Loading from 'components/loading';
import Header from 'features/account_settings/components/header';
import Mapping from 'features/account_settings/components/mapping';
import Notice from 'components/core/notice';
import { put } from 'util/request_helpers';
import { track } from 'util/track';

import styles from 'features/account_settings/components/mapping.scss';

const ACCOUNT_ID_MAPPING = 'account_id_mapping';
const ACCOUNT_DISPLAY_NAME_MAPPING = 'account_display_name_mapping';
const SUCCESS_MESSAGE = "Your account mapping has been updated! We'll be updating your data shortly.";
const SUCCESS_EVENT = 'Account traits configured';

const stores = {
  traitsStore: 'traitsStore',
};

@injectStores(stores)
@observer
class AccountSettings extends Component {
  static propTypes = {
    traitsStore: MobxTypes.observableObject.isRequired,
    product: PropTypes.object.isRequired,
    onSave: PropTypes.func,
  };

  static defaultProps = {
    onSave: noop,
  };

  constructor (props) {
    super(props);

    this.state = {
      [ACCOUNT_ID_MAPPING]: props.product.get(ACCOUNT_ID_MAPPING),
      [ACCOUNT_DISPLAY_NAME_MAPPING]: props.product.get(ACCOUNT_DISPLAY_NAME_MAPPING),
    };
  }

  componentWillMount () {
    const { traitsStore, } = this.props;

    if (!traitsStore.traits.length) {
      traitsStore.traits.loadTraits();
    }
  }

  _getAccountIdOption () {
    const { traitsStore, product } = this.props;
    const customMapping = product.get(ACCOUNT_ID_MAPPING);
    const options = this._getIdTraitOptions();

    return options.find(option => option.value === customMapping);
  }

  _getAccountDisplayNameOption () {
    const { traitsStore, product } = this.props;
    const options = this._getDisplayTraitOptions();
    const customMapping = product.get(ACCOUNT_DISPLAY_NAME_MAPPING);

    if (this._usingGroupTraits()) {
      return (
        options.find(option => option.value === customMapping) ||
        options.find(option => option.value === 'name') ||
        options.find(option => option.value === 'account name') ||
        options.find(option => option.value === 'company name')
      );
    }

    if (customMapping) {
      return options.find(option => option.value === customMapping);
    }
  }

  _getIdTraitOptions () {
    const { traitsStore } = this.props;
    const traits = traitsStore.traits.user;

    return traits.map(trait => ({ label: trait.name, value: trait.name }));
  }

  _getDisplayTraitOptions () {
    const { traitsStore } = this.props;
    const traits = this._usingGroupTraits() ?
      traitsStore.traits.group :
      traitsStore.traits.user;

    return traits.map(trait => ({ label: trait.name, value: trait.name }));
  }

  // TODO: Push this logic into the product model when we have one
  // Would prefer to not add to the existing backbone model
  _usingGroupTraits () {
    const { product } = this.props;

    return product.get(ACCOUNT_ID_MAPPING) === 'group id';
  }

  _isValid () {
    const { product } = this.props;
    const idMappingOption = this._getAccountIdOption();
    const nameMappingOption = this._getAccountDisplayNameOption();

    return !!idMappingOption && !!nameMappingOption;
  }

  _handleAccountIdChange = ({ value }) => {
    const { product } = this.props;

    product.set(ACCOUNT_ID_MAPPING, value);

    this.setState({
      [ACCOUNT_ID_MAPPING]: value,
    });
  };

  _handleAccountDisplayNameChange = ({ value }) => {
    const { product } = this.props;

    product.set(ACCOUNT_DISPLAY_NAME_MAPPING, value);

    this.setState({
      [ACCOUNT_DISPLAY_NAME_MAPPING]: value,
    });
  };

  _handleSave = () => {
    const { product } = this.props;

    if (this._isValid()) {
      const idMapping = this._getAccountIdOption();
      const nameMapping = this._getAccountDisplayNameOption();
      const params = omitBy({
        account_id_mapping: get(idMapping, 'value'),
        account_display_name_mapping: get(nameMapping, 'value'),
      }, isNil);

      put(`/products/${product.id}`, params, response => {
        if (status && status !== 200) {
          return this._handleSaveFailure(response);
        }

        return this._handleSaveSuccess(response);
      });
    }
  };

  _handleSaveFailure = ({ messages = [] }) => {
    this._notice.show(`
      There was an error saving your account mapping: ${messages.join(', ')}
    `, 'error');
  };

  _handleSaveSuccess = ({ account_id_mapping, account_display_name_mapping }) => {
    const { product } = this.props;

    product.set(ACCOUNT_ID_MAPPING, account_id_mapping);
    product.set(ACCOUNT_DISPLAY_NAME_MAPPING, account_display_name_mapping);
    this._notice.show(SUCCESS_MESSAGE, 'success');
    track(SUCCESS_EVENT);
  };

  _loading () {
    return (
      <div className={styles.loading}>
        <Loading />
      </div>
    );
  }

  render () {
    const { traitsStore, } = this.props;

    if (traitsStore.syncing) {
      return this._loading()
    }

    return (
      <Header>
        <Notice ref={notice => this._notice = notice} />
        <Mapping
          accountId={this._getAccountIdOption()}
          accountDisplayName={this._getAccountDisplayNameOption()}
          idTraits={this._getIdTraitOptions()}
          displayTraits={this._getDisplayTraitOptions()}
          onChangeAccountId={this._handleAccountIdChange}
          onChangeAccountDisplayName={this._handleAccountDisplayNameChange}
          onSave={this._handleSave}
          isValid={this._isValid()}
        />
      </Header>
    );
  }
}

export default AccountSettings;
