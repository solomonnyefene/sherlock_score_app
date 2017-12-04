import PropTypes from 'prop-types';
import React, { Component } from 'react';
import WeightList from './weight_list';

import styles from './content.scss';

class ScoreSlideoutContent extends Component {
  static propTypes = {
    events: PropTypes.object.isRequired,
    config: PropTypes.object.isRequired
  };

  render () {
    const { config, events } = this.props;

    return (
      <div className={styles.content}>
        <div className="content-row">
          <WeightList config={config} events={events} />
        </div>
      </div>
    );
  }
}

export default ScoreSlideoutContent;
