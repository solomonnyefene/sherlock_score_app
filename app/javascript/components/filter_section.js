import React from 'react';
import MaterialIcon from 'material-icons-react';
import PropTypes from 'prop-types';
import classnames from 'classnames';

import FilterButton from 'components/filter_button';
import styles from './filter_section.module.scss';

class FilterSection extends React.Component {
  state = {
    expanded: true,
  };

  render() {
    const {
      sectionTitle,
      filterOptions,
      selectedFilter,
      onClick,
      onAdd,
      onDelete,
    } = this.props;
    const { expanded } = this.state;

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

    const iconClass = classnames(styles.iconContainer, {
      [styles.hidden]: expanded,
      [styles.disabled]: filterOptions.length === 0,
    });

    const sectionTitleClass = classnames(styles.sectionTitle, {
      [styles.disabled]: filterOptions.length === 0,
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
        {expanded && <div className={styles.filtersContainer}>{filters}</div>}
      </div>
    );
  }
}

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
};

export default FilterSection;
