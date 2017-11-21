import PropTypes from 'prop-types';
import React from 'react';
import { percentage } from 'util/format';
import ProgressBar from 'components/progress_bar';
import Well from 'components/well';

import styles from './inline_progress.scss';

const InlineProgress = ({ headline, progress = 0, maxProgress = 1 }) => {
  const completionRate = percentage(progress / maxProgress, { maxDigits: 0 });

  return (
    <div className={styles.container}>
      <Well>
        <div className={styles.progressContainer}>
          <h5 className={styles.headline}>{headline}</h5>
          <p className={styles.completion}>
            Percentage Complete:
            <span className={styles.completionRate}>
              ({completionRate})
            </span>
          </p>
          <ProgressBar now={progress} max={maxProgress} />
        </div>
      </Well>
    </div>
  );
};

InlineProgress.propTypes = {
  headline: PropTypes.string.isRequired,
  progress: PropTypes.number,
  maxProgress: PropTypes.number
};

export default InlineProgress;
