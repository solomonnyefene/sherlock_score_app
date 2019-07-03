import React from 'react';

import TooltipButton from 'components/core/tooltip_button';
import styles from './help_text.module.scss';

export default ({ label, tooltip, url }) => (
  <React.Fragment>{label}
    <TooltipButton
      title={tooltip}
      theme="text"
      additionalClassNames={styles.tooltipBtn}
    >
      <a
        target="_blank"
        href={url}
      >
        <i className="fa fa-info-circle" />
      </a>
    </TooltipButton>
  </React.Fragment>
);
