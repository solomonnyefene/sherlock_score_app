import React, { Component } from 'react';
import PropTypes from 'prop-types';

import styles from './new_segment.scss';
import SegmentTitle from 'components/segment_title';

class NewSegment extends Component {
  static propTypes = {
    scope: PropTypes.string.isRequired,
  };

  handleCancel() {
    return;
  }

  handleCreate() {
    return;
  }

  renderCancel() {
    return (
      <div
        key='cancel'
        onClick={this.handleCancel}
        className={styles.button}
      >
        Cancel
      </div>
    );
  }

  renderCreate() {
    return (
      <div
        key='create'
        onClick={this.handleCreate}
        className={`${styles.button} ${styles.active}`}
      >
        Create Segment
      </div>
    );
  }

  render() {
    const { scope } = this.props

    return (
      <React.Fragment>
        <SegmentTitle
          title={`New ${scope} segment`}
          actions={[
            this.renderCancel(),
            this.renderCreate(),
          ]}
        />
      </React.Fragment>
    )
  }
};

export default NewSegment;
