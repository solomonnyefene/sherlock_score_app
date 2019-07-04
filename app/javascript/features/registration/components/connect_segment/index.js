import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import Collapse, { Panel } from 'rc-collapse';
import 'rc-collapse/assets/index.css';

import styles from './index.module.scss';
import plaid from '../../../../../assets/images/onboarding_plaid.png';
import Title from 'features/registration/components/shared/title';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';
import ConnectSegmentButton from 'components/connect_segment_button';

const CollapseHeader = () => (
  <Fragment>
    <h5>Not sure if you're using Segment?</h5>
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
      <SidePanelContainer img={plaid}>
        <Title
          title="Connect with Segment"
          subtitle={[
            "We use your Segment data to score your users and accounts.",
            "If you're using Segment, please enable it with Sherlock.",
          ]}
        />
        { this.renderForm() }
        { this.renderHelperText() }
      </SidePanelContainer>
    );
  };
}

export default ConnectSegment;
