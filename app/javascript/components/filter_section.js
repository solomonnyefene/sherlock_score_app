import React, { useState, useEffect } from 'react';
import MaterialIcon from 'material-icons-react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import API from './../api';
import axios from '../api';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import FilterButton from 'components/filter_button';
import styles from './filter_section.module.scss';
import { set } from 'lodash';

const grid = 8;

const getItemStyle = (isDraggingOver, draggableStyle) => ({
  userSelect: 'none',
  padding: 5,
  margin: `0 0 ${grid}px 0`,
  background: isDraggingOver ? 'lightblue' : 'lightgrey',
  ...draggableStyle,
});

const getListStyle = (isDraggingOver) => ({
  padding: grid,
  width: '100%',
});

const RefineData = (data) => {
  const _data = data.map((option) => {
    return { ...option, id: option.id.toString() };
  });
  return _data
}

const FilterSection = ({
  sectionTitle,
  filterOptions,
  selectedFilter,
  onClick,
  onAdd,
  scoreId,
  onDelete,
  isCustom,
  scope,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [segments, updateSegments] = useState([]);
  const [hoveredSegmentId, setHoveredSegmentId] = useState(null);
  const update = segments.length === 0;
  const refinedOptions = RefineData(filterOptions)

  useEffect(() => {
    if (update) {
      updateSegments(refinedOptions);
    }
  }, [update, segments, refinedOptions]);

  const iconClass = classnames(styles.iconContainer, {
    [styles.hidden]: expanded,
    [styles.disabled]: filterOptions.length === 0,
  });

  const sectionTitleClass = classnames(styles.sectionTitle, {
    [styles.disabled]: filterOptions.length === 0,
  });

  const handleMouseOver = (id) => {
    setHoveredSegmentId(id);
  };

  const onDragEnd = (result) => {
    const items = segments;
    if (result.destination === null) {
      updateSegments(items);
    } else {
      const [reorderedItem] = items.splice(result.source.index, 1);
      items.splice(result.destination.index, 0, reorderedItem);
      API.post(`/app/scores/${scoreId}/reorder-segments`, {
        order: items,
        scope: scope === 'accounts' ? 'account' : 'user',
      }).then((response) => {
        updateSegments(RefineData(response.segments));
      });
    }
  };

  const filters = filterOptions.map(({ id, name, count }) => {
    return (
      <React.Fragment key={id}>
        <FilterButton
          id={id}
          label={name}
          count={count}
          active={id === selectedFilter}
          onClick={onClick}
          onDelete={onDelete}
        />
      </React.Fragment>
    );
  });

  return (
    <div className={styles.sectionContainer}>
      <div className={styles.sectionTitleContainer}>
        <div
          onClick={() => this.setState({ expanded: !expanded })}
          className={sectionTitleClass}
        >
          <div className={iconClass}>
            <MaterialIcon icon="arrow_drop_down" size={22} />
          </div>
          {sectionTitle}
        </div>
        {onAdd && (
          <div className={styles.addButton} onClick={() => onAdd()}>
            <MaterialIcon icon="add_circle_outline" size={22} />
          </div>
        )}
      </div>

      <div
        style={{
          cursor: isCustom && hoveredSegmentId && 'move',
        }}
      >
        {!isCustom && (
          <React.Fragment>
            {expanded && (
              <div className={styles.filtersContainer}>{filters}</div>
            )}
          </React.Fragment>
        )}
        {isCustom && (
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="segments">
              {(provided, snapshot) => (
                <div
                  style={getListStyle(snapshot.isDraggingOver)}
                  className="segments"
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                >
                  {segments.map(({ id, name, count }, index) => {
                    return (
                      <React.Fragment>
                        {isCustom && (
                          <Draggable key={id} draggableId={id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                style={getItemStyle(
                                  snapshot.isDragging,
                                  provided.draggableProps.style
                                )}
                                onMouseOver={() => handleMouseOver(id)}
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                              >
                                <FilterButton
                                  id={id}
                                  label={name}
                                  count={count}
                                  onClick={onClick}
                                  onDelete={onDelete}
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  active={
                                    id === selectedFilter &&
                                    selectedFilter.toString()
                                  }
                                  indicateDraggable={id === hoveredSegmentId}
                                />
                              </div>
                            )}
                          </Draggable>
                        )}
                      </React.Fragment>
                    );
                  })}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>
    </div>
  );
};

FilterSection.propTypes = {
  filterOptions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      count: PropTypes.number.isRequired,
    })
  ),
  sectionTitle: PropTypes.string.isRequired,
  selectedFilter: PropTypes.number,
  onClick: PropTypes.func,
  onAdd: PropTypes.func,
  onDelete: PropTypes.func,
  isCustom: PropTypes.bool,
};

export default FilterSection;
