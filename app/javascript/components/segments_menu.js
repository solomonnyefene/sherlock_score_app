import React, {useEffect, useState} from 'react';

import FilterButton from '../components/filter_button';
import FilterSection from '../components/filter_section';
import styles from './segments_menu.module.scss';
import {isEmpty} from 'lodash';
import API from './../api';

const RefineData = (data) => {
  const _data = data.map((option) => {
    return { ...option, id: option.id.toString() };
  });
  return _data
}

export default ({
  onSelectSegment,
  selectedSegmentId,
  scope,
  scoreId,
  segments,
  totalCount,
  totalActiveCount,
  isDeletedSegment,
  hasActivation = false,
  onAdd = () => {},
  onDelete = () => {},
}) => {

  const [customSegments, setCustomSegments] = useState([]);
  const shouldUpdate = isEmpty(customSegments) || isDeletedSegment ;

  useEffect(() => {
    if(shouldUpdate){
      setCustomSegments(RefineData((segments || [] ).filter((segment) => !segment.default)))
    }
  })

  const onDragEnd = (result) => {
    const items = customSegments;
    if (result.destination === null) {
      setCustomSegments(items);
    } else {
      const [reorderedItem] = items.splice(result.source.index, 1);
      items.splice(result.destination.index, 0, reorderedItem);
      API.post(`/app/scores/${scoreId}/reorder-segments`, {
        order: items,
        scope: scope === 'accounts' ? 'account' : 'user',
      }).then((response) => {
        setCustomSegments(RefineData(response.segments));
      });
    }
  };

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
          data-testid="filter-section"
          isCustom={true}
          filterOptions={customSegments}
          scope={scope}
          scoreId={scoreId}
          sectionTitle={'Custom segments'}
          onClick={(id) => onSelectSegment(id)}
          selectedFilter={selectedSegmentId}
          onAdd={onAdd}
          onDragEnd={onDragEnd}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
};
