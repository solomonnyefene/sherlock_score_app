import React from 'react';

import FilterButton from 'components/filter_button';
import FilterSection from 'components/filter_section';
import styles from './segments_menu.module.scss';

export default ({
  onSelectSegment,
  selectedSegmentId,
  scope,
  scoreId,
  segments,
  totalCount,
  totalActiveCount,
  hasActivation = false,
  onAdd = () => {},
  onDelete = () => {},
}) => {
  const prioritySegments = segments
    ? segments.filter((segment) => {
        const hideActivation =
          !hasActivation &&
          (segment.name === 'Activated accounts' ||
            segment.name === 'Activated users');

        return segment.default && !hideActivation;
      })
    : [];

  return (
    <div className={styles.container}>
      <div className={styles.mainButtons}>
        <FilterButton
          id={null}
          label={`All ${scope}`}
          count={totalCount}
          active={selectedSegmentId === null}
          onClick={() => onSelectSegment(null)}
        />
        <FilterButton
          id={null}
          label={`All active ${scope}`}
          count={totalActiveCount}
          active={selectedSegmentId === -1}
          onClick={() => onSelectSegment(-1)}
        />
      </div>
      <FilterSection
        isCustom={false}
        filterOptions={prioritySegments}
        sectionTitle={'Priority segments'}
        onClick={(id) => onSelectSegment(id)}
        selectedFilter={selectedSegmentId}
      />
      <div style={{marginTop:'40px'}}>
        <FilterSection
          isCustom={true}
          filterOptions={
            segments ? segments.filter((segment) => !segment.default) : []
          }
          scope={scope}
          scoreId={scoreId}
          sectionTitle={'Custom segments'}
          onClick={(id) => onSelectSegment(id)}
          selectedFilter={selectedSegmentId}
          onAdd={onAdd}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
};
