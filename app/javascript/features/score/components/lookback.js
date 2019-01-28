import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';
import classNames from 'classnames';

import Select from 'components/core/select';
import TooltipButton from 'components/core/tooltip_button';
import styles from 'features/score/components/lookback.scss';

@observer
class Lookback extends Component {
  static propTypes = {
    value: PropTypes.number.isRequired,
    options: PropTypes.array.isRequired,
    onChange: PropTypes.func,
    tooltip: PropTypes.string,
  };

  static defaultProps = {
    onChange: noop,
    tooltip: '',
  };

  render () {
    const {
      value,
      options,
      onChange,
      tooltip,
    } = this.props;

    return (
      <div className={styles.container}>
        <Select
          options={options}
          containerClass={styles.lookbackContainer}
          className={classNames(styles.lookback, 'select-container')}
          onChange={({ key }) => onChange(key)}
          value={value}
        />
        <span className={styles.label}>day engagement score</span>
        { tooltip && (
          <span className={styles.tooltip}>
            <TooltipButton
              size="minimal"
              theme="black"
              placement="below-left"
              title={tooltip}
            >
              ?
            </TooltipButton>
          </span>
        )}
      </div>
    );
  }
}

export default Lookback;
