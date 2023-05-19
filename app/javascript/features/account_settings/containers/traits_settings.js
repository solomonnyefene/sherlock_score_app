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
import TabbedView from '../../../components/tabbed_view';
import _ from 'underscore';
import styles from './traits_settings.module.scss';
const ACCOUNT_ID_MAPPING = 'account_id_mapping';
const ACCOUNT_DISPLAY_NAME_MAPPING = 'account_display_name_mapping';
const INTERCOM_LINK = 'https://support.sherlockscore.com/en/articles/6137459-mapping-data-types-for-traits';
const SUCCESS_EVENT = 'Account traits configured';
const stores = {
  traitsStore: 'traitsStore',
};
const DATA_TYPES = [
  {
    label: 'String',
    value: 'string',
  },
  {
    label: 'Number',
    value: 'float',
  },
  {
    label: 'Date / Time',
    value: 'datetime',
  },
  {
    label: 'Percentage',
    value: 'percentage',
  },
];

@injectStores(stores)
@observer
class TraitsSettings extends Component {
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
      traits: { user: [], group: [] },
      original_traits: { user: [], group: [] },
      loading: false,
      scope: props.scope,
      saving: false,
    };
  }

  traitsList = (traits) => {
    const _traits = traits.filter((trait) =>
     trait.name !== "owner_email_sherlock" && trait.name !== "owner_sherlock" 
    );
    return _traits.map((trait, index) => {
      return (
        <div
          className="my-4 grid grid-cols-2 place-items-center justify-items-end col-gap-4"
          key={`select_traits_` + index}
        >
          <div className="w-auto grid content-center">
            <p className="inline-block align-middle text-right">{trait.name}</p>
          </div>
          <div className="w-64">
            <Select
              data-testid="select"
              className="w-full"
              value={DATA_TYPES.find((type) => type.value == trait.data_type)}
              options={DATA_TYPES}
              onChange={this._handleDataTypeChange.bind(
                null,
                index,
                trait.scope
              )}
            />
          </div>
        </div>
      );
    });
  };

  componentDidMount = () => {
    this.setState({
      ...this.state,
      loading: true,
    });
    api.get(`/app/traits.json`).then((response) => {
      var grouped_traits = this.groupedTraits(response);
      this.setState({
        ...this.state,
        traits: { ...grouped_traits },
        original_traits: { ...this.groupedTraits(response) },
        loading: false,
      });
    });
  };
  _isValid = () => {
    return true;
  };

  groupedTraits = (traits) => {
    traits = traits.filter((trait) => !trait.name.includes('sherlock_'));
    return _.groupBy(traits, (trait) => {
      return trait.scope;
    });
  };

  _handleDataTypeChange = (index, scope, selected_option) => {
    var new_traits = { ...this.state.traits };
    new_traits[scope][index] = {
      ...new_traits[scope][index],
      data_type: selected_option.value,
    };

    this.setState({
      ...this.state,
      traits: { ...new_traits },
    });
  };

  _handleSave = () => {
    const { product } = this.props;

    if (this._isValid()) {
      this.setState({
        ...this.state,
        saving: true,
      });
      api
        .put(`/app/traits`, {
          traits: this.state.traits,
          original_traits: this.state.original_traits,
        })
        .then((response) => {
          //   return this._handleSaveFailure(response);
          var traits = this.groupedTraits(response);
          this.setState({
            ...this.state,
            traits: { ...traits },
            original_traits: { ...this.groupedTraits(response) },
            saving: false,
          });
          this._notice.show(
            `
            Traits Data Types Successfully Updated
          `,
            'success'
          );
          return this._handleSaveSuccess();
        })
        .catch((error) => {
          this.setState({
            ...this.state,
            saving: false,
          });
          this._handleSaveFailure([]);
        });
    }
  };

  _handleSaveFailure = ({ messages = [] }) => {
    this._notice.show(
      `
      There was an error saving your data types: ${messages.join(', ')}
    `,
      'error'
    );
  };

  _handleSaveSuccess = () => {
    track(SUCCESS_EVENT);
  };

  _loading() {
    return (
      <div className="mx-auto my-0">
        <Loading />
      </div>
    );
  }

  render() {
    return (
      <div
        className={[
          'flex flex-col items-center justify-center  p-8 pb-12 ',
          'bg-white border border-gray-400 border-solid',
        ].join(' ')}
      >
        {this.state.loading ? (
          this._loading
        ) : (
          <>
            <h1 className="my-4 text-xl font-bold text-gray-900">
              Set data types for user and account traits
            </h1>
            <p className="text-base leading-normal text-center">
              Make it easier to filter, segment and sort your traits data by
              setting specific data types for each trait. Learn more about data
              type{' '}
              <a target="_blank" href={INTERCOM_LINK}>
                here
              </a>
            </p>
            <div className={styles.settingsContainer}>
              <Notice ref={(notice) => (this._notice = notice)} />

              <TabbedView centered={true}>
                <TabbedView.View tab="user" label="User Traits">
                  {this.traitsList(this.state.traits.user)}
                </TabbedView.View>
                <TabbedView.View tab="group" label="Account Traits">
                  {this.traitsList(this.state.traits.group)}
                </TabbedView.View>
              </TabbedView>
              <div className="my-4 grid grid-cols-6 col-gap-4 pt-4">
                <ButtonWithIcon
                  className="col-start-3 col-span-2"
                  disabled={this.state.saving}
                  onClick={this._handleSave}
                  variant="primary"
                >
                  Save Traits Mapping
                </ButtonWithIcon>
              </div>

              <p className="pt-0 mtext-sm text-gray-600">
                {"(don't worry - you can change this later)"}
              </p>
            </div>
          </>
        )}
      </div>
    );
  }
}

export default TraitsSettings;
