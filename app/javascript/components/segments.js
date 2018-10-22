import React from 'react';
import { Link } from 'react-router-dom'

import Badge from 'components/badge';
import styles from './segments.scss';

export default ({ scoreId, segments, label = 'account' }) => (
  <div className={styles.segmentsContainer}>
    <h5>Segments</h5>
    <div className={styles.segments}>
      {segments.map(segment => (
        <div key={segment.id} className={styles.segment}>
          <Link to={`/scores/${scoreId}/segments/${segment.id}`}>
            <Badge>{segment.name}</Badge>
          </Link>
        </div>
      ))}
      {!segments.length && <p>No segments yet for this {label}.</p>}
    </div>
  </div>
);
