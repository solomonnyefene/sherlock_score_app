import React, { Component } from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';

import styles from './blank.module.scss';
// import ConnectSegmentLoading from 'components/connect_segment_loading';
// import ExternalResourceContainer from 'components/external_resource/containers';
import ResponsiveHeaderLogo from 'features/registration/components/shared/responsive_header_logo';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

export default class Blank extends Component {
  static propTypes = {
    userRole: PropTypes.string.isRequired,
  };

  render () {
    const { userRole } = this.props;
    const hideOnLargeScreensArticle = cx(styles.article, styles.hideOnLargeScreens);

    return (
      <SidePanelContainer
        blueTheme
        // rightPanelContent={this.renderMapOverlay()}
      >
        <ResponsiveHeaderLogo />
        <div className={styles.topMarketingText}>
          <h1>Welcome to Sherlock</h1>
        </div>
        <article className={styles.article}>
          <h3>We're on the case!</h3>
          <h1>
            Your events are being processed. After that's
            done, you can set up your first scoring profile.
          </h1>
        </article>
        <article className={hideOnLargeScreensArticle}>
          <h3>Quite eager to get started?</h3>
          <h1>
            Very well, here's how to set up scoring profiles.
          </h1>
          <a href="#" className={styles.button}>
            Read blog post
          </a>
        </article>
        <div className={styles.support}>
          <a href="#">Need support?</a>
        </div>
        <div className={styles.bottomMarketingText}>
          <h1>Welcome to Sherlock</h1>
        </div>
      </SidePanelContainer>
    );

    // return (
    //   <div className={styles.container}>
    //     <div className={styles.card}>
    //       <h1>Welcome to Sherlock!</h1>
    //       <div className={styles.content}>
    //           <p className={styles.message}>
    //             We're collecting and processing your events from Segment at the moment.
    //             This may take up to 24 hours - we'll ping you by email once it's ready!
    //           </p>
    //           <ConnectSegmentLoading />
    //           <p className={styles.message}>
    //             Once we're done collecting your events, you can set up your first scoring profile!
    //             In the meantime, here are some resources:
    //           </p>
    //       </div>
    //       <ExternalResourceContainer userRole={userRole} />
    //     </div>
    //   </div>
    // );
  };
};
