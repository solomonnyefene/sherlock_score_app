import ButtonWithIcon from 'components/button_with_icon';
import Loading from 'components/loading';
import Notice from 'components/core/notice';
import PropTypes from 'prop-types';
import Select from 'react-select';
import React, { Component } from 'react';
import api from 'api';
import { injectStores } from 'lib/stores';
import { noop, omitBy, isNil, get } from 'lodash';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { track } from 'util/track';

const ACCOUNT_ID_MAPPING = 'account_id_mapping';
const ACCOUNT_DISPLAY_NAME_MAPPING = 'account_display_name_mapping';
const INTERCOM_LINK =
  'https://intercom.help/sherlockscore/account-based-engagement/my-accounts-tab-isnt-populating-whats-the-deal';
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

  constructor(props) {
    super(props);

    this.state = {
      [ACCOUNT_ID_MAPPING]: props.product.get(ACCOUNT_ID_MAPPING),
      [ACCOUNT_DISPLAY_NAME_MAPPING]: props.product.get(
        ACCOUNT_DISPLAY_NAME_MAPPING
      ),
    };
  }

  componentWillMount() {
    const { traitsStore } = this.props;

    if (!traitsStore.traits.length) {
      traitsStore.traits.loadTraits();
    }
  }

  _getAccountIdOption() {
    const { traitsStore, product } = this.props;
    const customMapping = product.get(ACCOUNT_ID_MAPPING);
    const options = this._getIdTraitOptions();

    return options.find((option) => option.value === customMapping);
  }

  _getAccountDisplayNameOption() {
    const { traitsStore, product } = this.props;
    const options = this._getDisplayTraitOptions();
    const customMapping = product.get(ACCOUNT_DISPLAY_NAME_MAPPING);

    if (this._usingGroupTraits()) {
      return (
        options.find((option) => option.value === customMapping) ||
        options.find((option) => option.value === 'name') ||
        options.find((option) => option.value === 'account name') ||
        options.find((option) => option.value === 'company name')
      );
    }

    if (customMapping) {
      return options.find((option) => option.value === customMapping);
    }
  }

  _getIdTraitOptions() {
    const { traitsStore } = this.props;
    const traits = traitsStore.traits.user;

    return traits.map((trait) => ({ label: trait.name, value: trait.name }));
  }

  _getDisplayTraitOptions() {
    const { traitsStore } = this.props;
    const traits = this._usingGroupTraits()
      ? traitsStore.traits.group
      : traitsStore.traits.user;

    return traits.map((trait) => ({ label: trait.name, value: trait.name }));
  }

  // TODO: Push this logic into the product model when we have one
  // Would prefer to not add to the existing backbone model
  _usingGroupTraits() {
    const { product } = this.props;

    return product.get(ACCOUNT_ID_MAPPING) === 'group id';
  }

  _isValid() {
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
      const params = omitBy(
        {
          account_id_mapping: get(idMapping, 'value'),
          account_display_name_mapping: get(nameMapping, 'value'),
        },
        isNil
      );

      api.put(`/products/${product.id}`, params).then((response) => {
        if (status && status !== 200) {
          return this._handleSaveFailure(response);
        }

        return this._handleSaveSuccess(response);
      });
    }
  };

  _handleSaveFailure = ({ messages = [] }) => {
    this._notice.show(
      `
      There was an error saving your account mapping: ${messages.join(', ')}
    `,
      'error'
    );
  };

  _handleSaveSuccess = ({
    account_id_mapping,
    account_display_name_mapping,
  }) => {
    const { product, onSave } = this.props;

    product.set(ACCOUNT_ID_MAPPING, account_id_mapping);
    product.set(ACCOUNT_DISPLAY_NAME_MAPPING, account_display_name_mapping);
    track(SUCCESS_EVENT);
    onSave();
  };

  _loading() {
    return (
      <div className="mx-auto my-0">
        <Loading />
      </div>
    );
  }

  render() {
    const { traitsStore } = this.props;

    if (traitsStore.syncing) {
      return this._loading();
    }

    return (
      <div
        className={[
          'flex flex-col items-center justify-center p-8 pb-12 ',
          'bg-white border border-gray-400 border-solid',
        ].join(' ')}
      >
        <h1 className="my-4 text-xl font-bold text-gray-900">
          See a list of your most (and least) engaged accounts
        </h1>
        <p className="text-base leading-normal text-center">
          Get started by mapping the properties where your account data is
          stored.
          <br />
          Read more about it{' '}
          <a target="_blank" href={INTERCOM_LINK}>
            here
          </a>
          .
        </p>
        <Notice ref={(notice) => (this._notice = notice)} />
        <div className="my-4 grid grid-cols-2 col-gap-4">
          <div className="w-64">
            <label className="block font-semibold text-center">
              Account ID
            </label>
            <Select
              className="w-full my-4"
              value={this._getAccountIdOption()}
              options={this._getIdTraitOptions()}
              onChange={this._handleAccountIdChange}
            />
          </div>
          <div className="w-64">
            <label className="block font-semibold text-center">
              Account Display Name
            </label>
            <Select
              className="w-full my-4"
              value={this._getAccountDisplayNameOption()}
              options={this._getDisplayTraitOptions()}
              onChange={this._handleAccountDisplayNameChange}
            />
          </div>
        </div>
        <ButtonWithIcon
          className="m-auto"
          disabled={!this._isValid()}
          onClick={this._handleSave}
          variant="primary"
        >
          Save Settings
        </ButtonWithIcon>
        <p className="pt-4 text-sm text-gray-600">
          {"(don't worry - you can change this later)"}
        </p>
      </div>
    );
  }
}

export default AccountSettings;
