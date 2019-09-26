import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { findWhere } from 'underscore';
import classNames from 'classnames';
import Subheading from 'components/layout/subheading';

import styles from './tabs.module.scss';

export default class Tabs extends Component {
  static propTypes = {
    tabs: PropTypes.array.isRequired
  };

  constructor({ tabs: [activeTab = {}] }) {
    super();

    this.state = {
      activeTab: activeTab.key
    };
  }

  _tabTo(activeTab) {
    this.setState({ activeTab });
  }

  _getActiveTab() {
    const { activeTab } = this.state;
    const { tabs } = this.props;

    return findWhere(tabs, { key: activeTab });
  }

  _renderTab({ key, name }) {
    const { activeTab } = this.state;
    const classname = classNames({ [styles.active]: activeTab === key });

    return (
      <a key={key} className={classname} onClick={() => this._tabTo(key)}>
        {name}
      </a>
    );
  }

  render() {
    const { heading, tabs } = this.props;
    const activeTab = this._getActiveTab();

    return (
      <div>
        <div className={styles.tabs}>
          {tabs.map(tab => this._renderTab(tab))}
        </div>
        <div className={styles.content}>{activeTab.render()}</div>
      </div>
    );
  }
}
