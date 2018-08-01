import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';
import { Link } from 'react-router-dom';
import Select from 'components/select';
import MaterialIcon from 'material-icons-react';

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
    const { options, onChange, value, onNew, editLink, currentName } = this.props;

    if (!options.length) {
      return null;
    }

    return (
      <div className={styles.score}>
        <Select
          key={currentName}
          valueClass={styles.select}
          options={options}
          onChange={onChange}
          value={value}
          action="+ New score profile"
          onAction={onNew}
        />
        <Link to={editLink}>
          <MaterialIcon icon="settings" size={20} color="#ACACAC" />
        </Link>
      </div>
    );
  }
}

export default ScoreSelector;
