import React, { Component } from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';

import styles from './blank.module.scss';
import ExternalResourceContainer from 'components/external_resource/containers';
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
        rightPanelContent={
          <ExternalResourceContainer userRole={userRole} />
        }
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
          <a
            target="_blank"
            className={styles.button}
            href="https://www.sherlockscore.com/blog/best-practices-for-creating-product-engagement-scores-in-sherlock/"
          >
            Read blog post
          </a>
        </article>
        <div className={styles.support}>
          <a href="mailto:support@sherlockscore.com">Need support?</a>
        </div>
        <div className={styles.bottomMarketingText}>
          <h1>Welcome to Sherlock</h1>
        </div>
      </SidePanelContainer>
    );
  };
};
