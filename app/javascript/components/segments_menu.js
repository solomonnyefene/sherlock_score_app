import React from 'react';

import FilterButton from 'components/filter_button';
import FilterSection from 'components/filter_section';
import styles from './segments_menu.scss';
import { numeric } from 'util/format';

export default ({
  onSelectSegment, selectedSegmentId, scope, segments, totalCount, onAdd = () => {}
}) => (
  <div className={styles.container}>
    <FilterButton
      id={null}
      label={`All ${scope}`}
      count={totalCount ? numeric(totalCount) : '-'}
      active={selectedSegmentId === null}
      standalone
      onClick={() => onSelectSegment(null)}
    />
    <FilterSection
      filterOptions={segments ? segments.filter(segment => segment.default) : []}
      sectionTitle={'Default segments'}
      onClick={id => onSelectSegment(id)}
      selectedFilter={selectedSegmentId}
    />
    <FilterSection
      filterOptions={segments ? segments.filter(segment => !segment.default) : []}
      sectionTitle={'Custom segments'}
      onClick={id => onSelectSegment(id)}
      selectedFilter={selectedSegmentId}
      onAdd={onAdd}
    />
  </div>
);
