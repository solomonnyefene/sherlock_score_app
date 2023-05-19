import React from 'react';
import classNames from 'classnames';
import find from 'lodash/find';
import map from 'lodash/map';

import styles from './tabbed_view.module.scss';

export default class TabbedView extends React.Component {
  static View = ({ children }) => <div>{children}</div>;

  static Tab = ({ children, isActive }) => (
    <div className={classNames(styles.tab, isActive && styles.activeTab)}>
      {children}
    </div>
  );

  constructor(props) {
    super(props);

    const firstChild = props.children && props.children[0]

    this.state = {
      activeTab: firstChild && firstChild.props.tab ,
    };
  }

  setActiveTab(activeTab) {
    this.setState({ activeTab });
  }

  render() {
    const views = map(this.props.children, 'props');
    const activeTabName = this.state.activeTab;
    const activeTab = find(views, (view) => view && view.tab === activeTabName);
    

    return (
      <>
        <div
          className={styles && styles.tabs}
          style={
            this.props.centered ? { textAlign: 'center !important' } : null
          }
        >
          {views.map(
            (view) =>
             view && !view.hidden && (
                <span
                  key={view.tab}
                  data-testid='span'
                  onClick={() => this.setActiveTab(view.tab)}
                >
                  <TabbedView.Tab isActive={activeTabName === view.tab}>
                    {view.label}
                  </TabbedView.Tab>
                </span>
              )
          )}
        </div>
        {activeTab && activeTab.children}
      </>
    );
  }
}
