import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import isFunction from 'lodash/isFunction';

import styles from './comparison_base.module.scss';
import Select from 'components/km_select';

@observer
class ComparisonBase extends React.Component {
  static propTypes = {
    options: PropTypes.array.isRequired,
    baseSegmentId: PropTypes.number,
    onBaseChange: PropTypes.func,
  };

  constructor (props) {
    super(props);

    this.state = {
      selectedSegmentId: props.baseSegmentId,
    };
  };

  handleSegmentChange ({ key, name }) {
    const {
      onBaseChange,
    } = this.props;

    this.setState({
      selectedSegmentId: key,
    });

    if (isFunction(onBaseChange)) {
      onBaseChange(key, name);
    }
  }

  render () {
    const {
      options,
    } = this.props;

    const {
      selectedSegmentId,
    } = this.state;

    return (
      <div className={styles.container}>
        <span className={styles.selectText}>
          Compared to
        </span>
        <Select
          options={options}
          value={selectedSegmentId || ''}
          onChange={this.handleSegmentChange.bind(this)}
        />
      </div>
    );
  };
}

export default ComparisonBase;
