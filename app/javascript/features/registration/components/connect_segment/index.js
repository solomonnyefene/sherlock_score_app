import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import Collapse, { Panel } from 'rc-collapse';
import 'rc-collapse/assets/index.css';

import SherlockLogo from '../../../../../assets/images/sherlock_horizontal.png';
import styles from './index.module.scss';
import ResponsiveLogo from 'features/registration/components/shared/responsive_logo';
import SegmentConnectBox from 'features/registration/components/shared/segment_connect_box';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

const CollapseHeader = () => (
  <Fragment>
    <h5>How do I do this? / I don't have access</h5>
    <i className="arrow" />
  </Fragment>
);

class ConnectSegment extends React.Component {
  static propTypes = {
    apiKey: PropTypes.string.isRequired
  };

  constructor(props) {
    super(props);

    this.state = {
      collapsed: 'api',
      helperTextOpen: false
    };
  }

  setCollapsed = collapsed => this.setState({ collapsed });

  renderForm = containerClassName => {
    const { collapsed } = this.state;

    const { apiKey } = this.props;

    return (
      <SegmentConnectBox
        apiKey={apiKey}
        collapsed={collapsed}
        setCollapsed={this.setCollapsed}
        containerClassName={containerClassName}
      />
    );
  };

  renderHelperText = () => (
    <Collapse className={styles.collapse}>
      <Panel
        showArrow={false}
        header={<CollapseHeader />}
        headerClass={styles.collapseHeader}
      >
        <div className={styles.collapseContent}>
          <p>
            We suggest emailing your <strong> product team</strong>. Not sure
            what to say? Try this:
          </p>
          <p className={styles.quote}>
            {
              <Fragment>
                Dear [amazing product manager],
                <br />
                <br />
                Are we using Segment?
                <br />
                <br />
                If we are, I'd like to try out a product called
                <a href="https://www.sherlockscore.com/" target="_blank">
                  {' '}
                  Sherlock
                </a>
                . Would you mind enabling with our production data?
                <br />
                <br />
                The API key is <strong>{`${this.props.apiKey}`}</strong>.<br />
                <br />
                Thanks!
              </Fragment>
            }
          </p>
        </div>
      </Panel>
    </Collapse>
  );

  render() {
    return (
      <SidePanelContainer rightPanelContent={this.renderForm()}>
        <ResponsiveLogo image={SherlockLogo} />
        <div className={styles.topMarketingText}>
          <h1>Connect your data source</h1>
          <h3>to start scoring users and accounts</h3>
        </div>
        {this.renderForm(styles.hideOnLargeScreens)}
        {this.renderHelperText()}
        <div className={styles.bottomMarketingText}>
          <h3>Remember, you can always come back later.</h3>
          <h1>We'll save your progress!</h1>
        </div>
      </SidePanelContainer>
    );
  }
}

export default ConnectSegment;
