import React, { Component } from 'react';
import Overlay from './overlay';

import styles from './slideout.scss';

class Slideout extends Component {
  state = {
    open: false
  };

  open () {
    this.setState({ open: true });
  }

  close () {
    this.setState({ open: false });
  }

  render () {
    const { open } = this.state;

    if (!open) {
      return null;
    }

    return (
      <div>
        <Overlay type="fixed" onClick={() => this.close()} />
        <div className={styles.slideout}>
          {this.props.children}
        </div>
      </div>
    );
  }
}

export default Slideout;
