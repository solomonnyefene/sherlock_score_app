import React from 'react';
import { Link } from 'react-router-dom';

import Badge from 'components/badge';
import styles from './segments.scss';

export default ({ scoreId, segments, label = 'account' }) => {
  let content = <p>-</p>;

  if (segments) {
    content = !segments.length
      ? <p>No segments yet for this {label}.</p>
      : segments.map(segment => (
        <div key={segment.id} className={styles.segment}>
          <Link to={`/scores/${scoreId}/segments/${segment.id}`}>
            <Badge>{segment.name}</Badge>
          </Link>
        </div>
      ));
  }

  return (
    <div className={styles.segmentsContainer}>
      <h5>Segments</h5>
      <div className={styles.segments}>
        {content}
      </div>
    </div>
  );
};
