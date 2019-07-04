import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { findWhere } from 'underscore';
import classNames from 'classnames';
import remove from 'lodash/remove';

import styles from './tabs.module.scss';

class Tabs extends Component {
  static propTypes = {
    tabs: PropTypes.array.isRequired
  };

  constructor ({ tabs, activeIndex }) {
    super();

    const activeTab = (activeIndex ? tabs[activeIndex] : tabs[0]) || {};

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

  renderTabs = tabs => {
    return Boolean(tabs.length) && (
      <span>
        {tabs.map(tab => this._renderTab(tab))}
      </span>
    )
  };

  render () {
    const { tabs } = this.props;
    const activeTab = this._getActiveTab();

    const leftTabs = [...tabs];
    const rightTabs = remove(leftTabs, { side: 'right' });

    return (
      <div>
        <div className={styles.tabs}>
          { this.renderTabs(leftTabs) }
          { this.renderTabs(rightTabs) }
        </div>
        <div>
          {activeTab.render()}
        </div>
      </div>
    );
  }
}

export default Tabs;
