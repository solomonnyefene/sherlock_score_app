import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import noop from 'lodash/noop';
import capitalize from 'lodash/capitalize';
import cx from 'classnames';

import styles from './index.scss';
import Heading from 'components/layout/heading';
import ExpressionTree from 'features/filters/containers/expression_tree';
import Help from 'features/activation/components/index/help';
import { SCOPES } from 'features/filters/constants';
import { track } from 'util/track';

const FILTER_TYPES = [
  'event',
  'property',
  'signed_up_at',
];

const ACTIVATION_STEPS_LIMIT = 8;

@observer
export default class Activation extends React.Component {
  static propTypes = {
    segment: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES).isRequired,
    isCreate: PropTypes.bool,
    onSave: PropTypes.func,
    onCancel: PropTypes.func,
    onDelete: PropTypes.func,
    onUpdate: PropTypes.func,
  };

  static defaultProps = {
    isCreate: false,
    onSave: noop,
    onCancel: noop,
    onDelete: noop,
    onUpdate: noop,
  };

  constructor (props) {
    super(props);

    const { scope } = props;

    this.state = {
      stepsChanged: false,
      scopeName: scope === 'group' ? 'account' : scope,
    };
  }

  handleUpdate = () => {
    if (!this.props.noEvents) {
      track('Activation criteria updated');
    }
  
    this.setState({
      stepsChanged: true,
    });

    this.props.onUpdate();
  };

  handleSave = () => {
    if (!this.props.noEvents) {
      track(`Activation criteria saved - ${this.state.scopeName}`);
    }

    this.props.onSave();
  };

  renderHeading = () => {
    const {
      scopeName,
      stepsChanged,
    } = this.state;

    const {
      isCreate,
      onCancel,
      onDelete,
    } = this.props;

    const saveButtonClasses = cx(styles.button, {
      [styles.save]: stepsChanged,
      [styles.disabled]: !stepsChanged,
    });

    return (
      <Heading>
        {`${capitalize(scopeName)} activation settings`}
        <div className={styles.buttonsContainer}>
          {
            !isCreate && (
              <a
                className={cx(styles.button, styles.delete)}
                onClick={onDelete}
              >
                Delete activation
              </a>
            )
          }
          <a
            className={cx(styles.button, styles.cancel)}
            onClick={onCancel}
          >
            Cancel
          </a>
          <a
            className={saveButtonClasses}
            onClick={stepsChanged ? this.handleSave : noop}
          >
            Save settings
          </a>
        </div>
      </Heading>
    );
  };

  renderHeader = () => {
    const {
      scopeName,
    } = this.state;
    const { lite } = this.props

    return !lite && (
      <p className={styles.message}>
        {`What conditions should an ${scopeName} meet to be considered an`}
        <span className={styles.bold}>
          {` activated ${scopeName}`}
        </span>
        ?
      </p>
    );
  };

  renderConditions = () => {
    const {
      scope,
      segment,
    } = this.props;

    const filterTypes = [
      ...FILTER_TYPES,
    ];

    if (scope === 'group') {
      filterTypes.push('count');
    } else {
      filterTypes.push('group_trait');
    }

    return (
      <div className={styles.conditions}>
        <ExpressionTree
          editable
          scope={scope}
          operandsLimit={ACTIVATION_STEPS_LIMIT}
          onUpdate={this.handleUpdate}
          expressionTree={segment.filter}
          options={{
            scope,
            filterTypes,
            allowDelete: true,
            operandSteps: true,
            listHeader: this.renderHeader,
          }}
        />
      </div>
    );
  };

  render () {
    const {
      scopeName,
    } = this.state;

    const { lite } = this.props

    return (
      <Fragment>
        {!lite && this.renderHeading() }
        <div className={styles.content}>
          { this.renderConditions() }
          {!lite && <Help scope={scopeName} />}
        </div>
      </Fragment>
    );
  };
}
