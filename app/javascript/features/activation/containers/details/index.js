import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import { toJS, observable } from 'mobx';
import { PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import find from 'lodash/find';
import zipWith from 'lodash/zipWith';
import mapKeys from 'lodash/mapKeys';
import camelCase from 'lodash/camelCase';

import { injectStores } from 'lib/stores';
import Humanize from 'features/humanize/containers/humanize';
import Details from 'features/activation/components/details/index';

const stores = {
  scoresStore: 'scoresStore',
  activationsStore: 'activationsStore',
};

@withRouter
@injectStores(stores)
export default class DetailsContainer extends React.Component {
  static propTypes = {
    activationRate: PropTypes.number.isRequired,
    activationSteps: PropTypes.arrayOf(PropTypes.bool).isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    activationsStore: MobxTypes.observableObject.isRequired,
  };

  constructor (props) {
    super(props);

    this.state = {
      loading: true,
      criteria: [],
    };

    this.loadActivations();
  };

  loadActivations = () => {
    const {
      scope,
      activationsStore,
    } = this.props;

    return activationsStore
      .activations
      .loadActivations()
      .then(response => {
        const responseScope = scope === 'user' ? scope : 'account';
        const activation = find(response, activation => activation.scope === responseScope);

        this.setState({
          loading: false,
          criteria: activation ? activation.steps : [],
        });
      });
  };

  getOperand = step => {
    const {
      scope,
    } = this.props;

    const value = observable({
      type: step.type,
      filter: mapKeys(step, (value, key) => camelCase(key)),
    });

    return (
      <Fragment>
        <Humanize
          type="operand"
          scope={scope}
          value={value}
        />
      </Fragment>
    );
  };

  getConditions = () => {
    const {
      criteria,
    } = this.state;

    const {
      activationSteps,
    } = this.props;

    return zipWith(criteria, activationSteps, (step, completed) => {
      return {
        completed,
        title: this.getOperand(step),
      };
    });
  };

  handleActivation = () => {
    const {
      history,
      scoresStore: {
        currentScoreId,
      },
    } = this.props;

    history.push(`/scores/${currentScoreId}/accounts/activation`);
  };

  render() {
    const {
      activationRate,
      activationSteps,
    } = this.props;

    return (
      <Details
        activationRate={activationRate}
        activationSteps={activationSteps}
        conditions={this.getConditions()}
        onSettingsClick={this.handleActivation}
      />
    );
  }
}
