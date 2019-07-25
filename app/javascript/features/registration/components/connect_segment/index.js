import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import Collapse, { Panel } from 'rc-collapse';
import 'rc-collapse/assets/index.css';

import SherlockLogo from '../../../../../assets/images/sherlock_horizontal.png';
import styles from './index.module.scss';
import ResponsiveLogo from 'features/registration/components/shared/responsive_logo';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';
import ConnectSegmentButton from 'components/connect_segment_button';

const CollapseHeader = () => (
  <Fragment>
    <h5>How do I do this? / I don't have access</h5>
    <i className="arrow"></i>
  </Fragment>
);

class ConnectSegment extends React.Component {
  static propTypes = {
    apiKey: PropTypes.string.isRequired,
  };

  constructor(props) {
    super(props);

    this.state = {
      helperTextOpen: false,
    };
  };

  renderForm = () => {
    const {
      apiKey,
    } = this.props;

    return (
      <div className={styles.content}>
        <div className={styles.field}>
          <ConnectSegmentButton
            apiKey={apiKey}
          />
          <p className={styles.footnote}>
            {`API key: ${apiKey}`}
          </p>
        </div>
      </div>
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
            Teams use <a href="https://segment.com/" target="_blank">Segment</a> to send data to apps
            they're using. Currently, we only accept data from Segment. If you're not sure whether your
            team is using Segment, you should ask a member of your <strong> product team.</strong>
          </p>
          <h6>But what should I say?</h6>
          <p className={styles.quote}>{
            <Fragment>
              Hey [product person],<br /><br />
              Are we using Segment?<br /><br />
              If we are, I'd like to try out a product called
              <a href="https://www.sherlockscore.com/" target="_blank"> Sherlock</a>.
              Would you mind enabling with our production data?<br /><br />
              The API key is <strong>{`${this.props.apiKey}`}</strong>.<br /><br />
              Thanks!
            </Fragment>
          }</p>
        </div>
      </Panel>
    </Collapse>
  );

  render() {
    return (
      <SidePanelContainer>
        <ResponsiveLogo image={SherlockLogo} />
        <div className={styles.topMarketingText}>
          <h1>Connect your data source</h1>
          <h3>to start scoring users and accounts</h3>
        </div>
        { this.renderForm() }
        { this.renderHelperText() }
        <div className={styles.bottomMarketingText}>
          <h3>Remember, you can always come back later.</h3>
          <h1>We'll save your progress!</h1>
        </div>
      </SidePanelContainer>
    );
  };
}

export default ConnectSegment;
