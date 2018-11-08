import React from 'react';

import FilterButton from 'components/filter_button';
import FilterSection from 'components/filter_section';
import styles from './segments_menu.scss';

export default ({
  onSelectSegment, selectedSegmentId, scope, segments, totalCount
}) => (
  <div className={styles.container}>
    <FilterButton
      id={0}
      label={`All ${scope}`}
      count={totalCount || 0}
      active={selectedSegmentId === 0}
      standalone
      onClick={id => onSelectSegment(id)}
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
      onAdd={() => { console.log('ADD'); }}
    />
  </div>
);
