import React, { Component } from 'react';
import classNames from 'classnames';
import styles from './index.module.scss';

import Heading from 'components/layout/heading';


class Settings extends Component {
  render () {
    const { product } = this.props;
    const containerClasses = classNames(styles.cell, styles.container);

    return(
      <div>
        <Heading>Settings</Heading>

        <div className={containerClasses}>
          <h1>Auth token: {product.get('km_key') || "none"}</h1>
        </div>
      </div>
    )
  }
}

export default Settings;
