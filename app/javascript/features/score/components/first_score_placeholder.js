import React, { Component } from 'react';
import PropTypes from 'prop-types';
import noop from 'lodash/noop';

import Gong from '../../../../assets/images/gong.png';
import styles from './first_score_placeholder.module.scss';
import ResponsiveHeaderLogo from 'features/registration/components/shared/responsive_header_logo';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

export default class FirstScorePlaceholder extends Component {
  static propTypes = {
    handleClick: PropTypes.func,
  };

  static defaultProps = {
    handleClick: noop,
  };

  renderRightPanelImage = () => (
    <div className={styles.rightImage}></div>
  );

  render () {
    const {
      handleClick,
    } = this.props;

    return (
      <SidePanelContainer
        blueTheme
        rightPanelContent={this.renderRightPanelImage()}
      >
        <ResponsiveHeaderLogo />
        <div className={styles.marketingText}>
          <h3>You could not have come at a better time!</h3>
          <h1>Your data is ready!</h1>
        </div>
        <article className={styles.article}>
          <h3>Start winning the game of SaaS</h3>
          <h1>
            Set up your first scoring profile & master the revenue lifecycle
          </h1>
          <img src={Gong} />
          <button onClick={handleClick}>
            Go to setup
          </button>
        </article>
        <div className={styles.support}>
          <a href="mailto:support@sherlockscore.com">Need support?</a>
        </div>
      </SidePanelContainer>
    );
  };
};
