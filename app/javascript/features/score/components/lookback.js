import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';
import classNames from 'classnames';
import Select from 'components/core/select';

import styles from 'features/score/components/lookback.scss';

@observer
class Lookback extends Component {
  static propTypes = {
    value: PropTypes.number.isRequired,
    onChange: PropTypes.func,
    options: PropTypes.array.isRequired,
  };

  static defaultProps = {
    onChange: noop,
  };

  render () {
    const { value, onChange, options } = this.props;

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
      </div>
    );
  }
}

export default Lookback;
