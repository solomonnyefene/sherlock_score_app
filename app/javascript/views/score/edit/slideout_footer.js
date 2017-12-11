import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'underscore';
import NewButton from 'components/core/new_button';

import styles from './footer.scss';

class ScoreSlideoutFooter extends Component {
  static propTypes = {
    onSave: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
  };

  static defaultProps = {
    onSave: noop,
    onCancel: noop
  };

  render () {
    const { onSave, onCancel } = this.props;

    return (
      <div className={styles.footer}>
        <div className="content-row">
          <div className={styles.right}>
            <NewButton theme="tertiary" onClick={onCancel} size="large" className={styles.button}>
              Cancel
            </NewButton>
            <NewButton theme="primary" onClick={onSave} size="large" className={styles.button}>
              Save and update
            </NewButton>
          </div>
        </div>
      </div>
    );
  }
}

export default ScoreSlideoutFooter;
