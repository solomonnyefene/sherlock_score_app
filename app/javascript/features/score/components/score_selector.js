import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';

import Select from 'components/select';
import styles from 'features/score/components/score_selector.scss';

@observer
class ScoreSelector extends Component {
  static propTypes = {
    options: PropTypes.array.isRequired,
    onChange: PropTypes.func,
    value: PropTypes.number.isRequired,
    currentName: PropTypes.string.isRequired,
    editLink: PropTypes.string.isRequired,
    onNew: PropTypes.func,
  };

  static defaultProps = {
    onChange: noop,
    onNew: noop,
  };

  render () {
    const {
      value,
      options,
      onNew,
      onChange,
    } = this.props;

    if (!options.length) {
      return null;
    }

    const label = (
      <span className={styles.selectLabel}>
        Score Profiles
      </span>
    );

    return (
      <div className={styles.score}>
        <Select
          key="Score Profiles"
          action="+ New Score Profile"
          value={value}
          options={options}
          onAction={onNew}
          onChange={onChange}
          dropdownLabel={label}
          containerClass={styles.selectContainer}
          showDropdownArrow={false}
        />
      </div>
    );
  }
}

export default ScoreSelector;
