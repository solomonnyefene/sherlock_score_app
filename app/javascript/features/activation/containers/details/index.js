import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import { PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import find from 'lodash/find';
import extend from 'lodash/extend';
import zipWith from 'lodash/zipWith';

import { injectStores } from 'lib/stores';
import Humanize from 'features/humanize/containers/humanize';
import Details from 'features/activation/components/details/index';
import Segment from 'features/segments/stores/models/segment';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';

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

    const {
      scope,
    } = props;

    this.state = {
      loading: true,
      criteria: [],
      scopeName: scope === 'group' ? 'account' : scope,
    };

    this.loadActivations();
  };

  loadActivations = () => {
    const {
      scopeName,
    } = this.state;

    const {
      scope,
      activationsStore,
    } = this.props;

    return activationsStore
      .activations
      .loadActivations()
      .then(response => {
        const activation = find(response, activation => activation.scope === scopeName);

        const segment = {
          scope,
          name: 'Null segment',
          filter_definition: {
            type: 'and',
            operands: activation ? activation.steps : [],
          }
        };

        this._segment = new Segment(null, extend({}, DEFAULT_SEGMENT, segment));

        this.setState({
          loading: false,
        });
      });
  };

  humanize = step => {
    const {
      scope,
    } = this.props;

    return (
      <Fragment>
        <Humanize
          scope={scope}
          value={step}
          type="operand"
        />
        {
          (step.filter && step.filter.requiresDateRange) && (
            <Fragment>
              {" "}
              <Humanize
                scope={scope}
                value={step.filter.dateRange}
                type="period"
              />
            </Fragment> 
          )
        }
      </Fragment>
    );
  };

  getConditions = () => {
    const {
      activationSteps,
    } = this.props;

    const emptySegment = {
      filter: {},
    };

    const segment = this._segment || emptySegment;

    return zipWith(segment.filter.operands, activationSteps, (step, completed) => {
      return {
        completed,
        title: this.humanize(step),
      };
    });
  };

  handleActivation = () => {
    const {
      scopeName,
    } = this.state;

    const {
      history,
      scoresStore: {
        currentScoreId,
      },
    } = this.props;

    history.push(`/scores/${currentScoreId}/edit`, {
      openActivationTab: scopeName,
    });
  };

  render() {
    const {
      scopeName,
    } = this.state;

    const {
      activationRate,
    } = this.props;

    return (
      <Details
        scope={scopeName}
        activationRate={activationRate}
        conditions={this.getConditions()}
        onSettingsClick={this.handleActivation}
      />
    );
  }
}
