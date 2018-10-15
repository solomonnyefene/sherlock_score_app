import React from 'react';

import TooltipButton from 'components/core/tooltip_button';
import styles from './no_tenure.scss';

export default () => (
  <React.Fragment>N/A
    <TooltipButton
      title="Why am I not seeing the tenure trait?"
      theme="text"
      additionalClassNames={styles.tooltipBtn}
    >
      <a
        target="_blank"
        href="https://support.sherlockscore.com/sherlock-data/why-am-i-not-seeing-tenure-for-my-users-or-accounts-in-sherlock"
      >
        <i className="fa fa-info-circle" />
      </a>
    </TooltipButton>
  </React.Fragment>
);
