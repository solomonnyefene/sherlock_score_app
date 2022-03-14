import PropTypes from 'prop-types';
import React from 'react';
import capitalize from 'lodash/capitalize';
import cx from 'classnames';
import noop from 'lodash/noop';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import ExpressionTree from 'features/filters/containers/expression_tree';
import Heading from 'components/layout/heading';
import Help from 'features/activation/components/index/help';
import styles from './index.module.scss';
import { SCOPES } from 'features/filters/constants';
import { track } from 'util/track';

const FILTER_TYPES = ['event', 'property', 'signed_up_at', 'last_active', 'frequency'];

const ACTIVATION_STEPS_LIMIT = 10;

@observer
export default class Activation extends React.Component {
  static propTypes = {
    allEvents: PropTypes.bool,
    disableFilterTypes: PropTypes.array,
    isCreate: PropTypes.bool,
    onDelete: PropTypes.func,
    onSave: PropTypes.func,
    onUpdate: PropTypes.func,
    scope: PropTypes.oneOf(SCOPES).isRequired,
    segment: MobxTypes.observableObject.isRequired
  };

  static defaultProps = {
    allEvents: false,
    disableFilterTypes: [],
    isCreate: false,
    onDelete: noop,
    onSave: noop,
    onUpdate: noop
  };

  constructor(props) {
    super(props);

    this.state = {
      scopeName: '',
      stepsChanged: false
    };
  }

  componentDidMount() {
    this.handleScopeChange();
  }

  componentDidUpdate(prevProps) {
    const { scope } = this.props;

    if (prevProps.scope !== scope) {
      this.handleScopeChange();
    }
  }

  handleScopeChange = () => {
    const { scope } = this.props;

    this.setState({
      scopeName: scope === 'group' ? 'account' : scope
    });
  };

  handleUpdate = () => {
    if (!this.props.noEvents) {
      track('Activation criteria updated');
    }

    this.setState({
      stepsChanged: true
    });

    this.props.onUpdate();
  };

  handleSave = () => {
    if (!this.props.noEvents) {
      track(`Activation criteria saved - ${this.state.scopeName}`);
    }

    this.props.onSave();
  };

  renderHeader = () => {
    const { scopeName } = this.state;
    const { lite } = this.props;

    return (
      !lite && (
        <p className={styles.message}>
          {`What conditions should an ${scopeName} meet to be considered an`}
          <span className={styles.bold}>{` activated ${scopeName}`}</span>?
        </p>
      )
    );
  };

  renderConditions = () => {
    const {
      allEvents,
      disableFilterTypes,
      filtersToAdd = [],
      scope,
      segment
    } = this.props;

    const filterTypes = [...FILTER_TYPES, ...filtersToAdd];

    filterTypes.push(scope === 'group' ? 'count' : 'group_trait');

    const filterTypesFiltred = filterTypes.filter(
      filter => !disableFilterTypes.find(_filter => _filter === filter)
    );

    return (
      <div className={styles.conditions}>
        <ExpressionTree
          allEvents={allEvents}
          editable
          expressionTree={segment.filter}
          onUpdate={this.handleUpdate}
          operandsLimit={ACTIVATION_STEPS_LIMIT}
          options={{
            allowDelete: true,
            filterTypes: filterTypesFiltred,
            listHeader: this.renderHeader,
            operandSteps: true,
            scope
          }}
          scope={scope}
        />
      </div>
    );
  };

  render() {
    const { scopeName } = this.state;

    const { lite } = this.props;

    return (
      <div className={styles.content}>
        {this.renderConditions()}
        {!lite && <Help scope={scopeName} />}
      </div>
    );
  }
}
