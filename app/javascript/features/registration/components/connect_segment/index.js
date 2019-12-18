import Collapse, { Panel } from 'rc-collapse';
import React from 'react';
require('rc-collapse/assets/index.css');

import Body from 'components/body';
import ResponsiveLogo from '../shared/responsive_logo';
import SegmentConnectBox from '../shared/segment_connect_box';
import SherlockLogo from '../../../../../assets/images/sherlock_horizontal.png';
import SidePanelContainer from '../shared/side_panel_container';
import Subheading from 'components/subheading';
import Title from 'components/title';
import styles from './index.module.scss';

const ConnectSegment = ({ apiKey }) => {
  return (
    <SidePanelContainer
      rightPanelContent={<SegmentConnectBox apiKey={apiKey} />}
    >
      <ResponsiveLogo image={SherlockLogo} />
      <div className={styles.topMarketingText}>
        <Title>Connect your data source</Title>
        <Subheading>to start scoring users and accounts</Subheading>
      </div>
      <SegmentConnectBox
        apiKey={apiKey}
        containerClassName={styles.hideOnLargeScreens}
      />
      <HelperText apiKey={apiKey} />
      <div className={styles.bottomMarketingText}>
        <Subheading>Remember, you can always come back later.</Subheading>
        <Title>We'll save your progress!</Title>
      </div>
    </SidePanelContainer>
  );
};

const HelperText = ({ apiKey }) => (
  <Collapse className={styles.collapse}>
    <Panel
      header={<CollapseHeader />}
      headerClass={styles.collapseHeader}
      showArrow={false}
    >
      <Body>
        We suggest emailing your <strong>product team</strong>. Not sure what to
        say? Try this:
      </Body>
      <Body
        css={{
          fontStyle: 'italic',
          marginTop: 30
        }}
      >
        Dear [amazing product manager],
        <br />
        <br />
        Are we using Segment?
        <br />
        <br />
        If we are, I'd like to try out a product called{' '}
        <a
          css={{ cursor: 'pointer' }}
          href="https://www.sherlockscore.com/"
          target="_blank"
        >
          Sherlock
        </a>
        . Would you mind enabling with our production data?
        <br />
        <br />
        The API key is <strong>{`${apiKey}`}</strong>.<br />
        <br />
        Thanks!
      </Body>
    </Panel>
  </Collapse>
);

const CollapseHeader = () => (
  <>
    <h5>How do I do this? / I don't have access</h5>
    <i className="arrow" />
  </>
);

export default ConnectSegment;
