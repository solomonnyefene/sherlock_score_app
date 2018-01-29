import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { findWhere } from 'underscore';
import Header from './header';
import styles from '../index.scss';
import classNames from 'classnames';

class Tabs extends Component {
  static propTypes = {
    tabs: PropTypes.array.isRequired
  };

  constructor ({ tabs: [activeTab = {}] }) {
    super();

    this.state = {
      activeTab: activeTab.key
    };
  }

  _tabTo (activeTab) {
    this.setState({ activeTab });
  }

  _getActiveTab () {
    const { activeTab } = this.state;
    const { tabs } = this.props;

    return findWhere(tabs, { key: activeTab });
  }

  _renderTab ({ key, name }) {
    const { activeTab } = this.state;
    const classname = classNames({ [styles.active]: activeTab === key });

    return (
      <a key={key} className={classname} onClick={() => this._tabTo(key)}>
        {name}
      </a>
    );
  }

  render () {
    const { tabs } = this.props;
    const activeTab = this._getActiveTab();

    return (
      <div className={classNames(styles.distribution, styles.cell)}>
        <div className={styles.tabs}>
          {tabs.map(tab => this._renderTab(tab))}
        </div>
        <div>
          {activeTab.render()}
        </div>
      </div>
    );
  }
}

export default Tabs;
