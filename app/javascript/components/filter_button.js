import React from 'react';
import classnames from 'classnames';
import MaterialIcon from 'material-icons-react';
import PropTypes from 'prop-types';
import isNil from 'lodash/isNil';
import { numeric } from 'util/format';

const FilterButton = ({
  active,
  className,
  count,
  id,
  label,
  onClick,
  onDelete,
  standalone,
}) => {
  const containerClasses = classnames(
    'group cursor-pointer text-sm flex justify-between ml-10',
    { ['mt-9 mb-8']: standalone },
    className
  );

  const buttonClasses = classnames(
    'flex items-center justify-between flex-1 py-2 pl-2 pr-4 border border-transparent border-solid',
    {
      ['text-blue-900 border border-solid border-gray-500 bg-white font-bold rounded-sm']: active,
    }
  );

  const handleDelete = (e) => {
    onDelete(id);
    e.stopPropagation();
  };

  return (
    <div className={containerClasses} onClick={() => onClick(id)}>
      <div className={buttonClasses}>
        {onDelete && (
          <div
            className="opacity-0 group-hover:opacity-100 transition duration-100 ease-out"
            onClick={handleDelete}
          >
            <MaterialIcon icon="close" size={16} />
          </div>
        )}
        <div className="flex-1 ml-2">{label}</div>
        <div>{isNil(count) ? '-' : numeric(count)}</div>
      </div>
    </div>
  );
};

FilterButton.propTypes = {
  id: PropTypes.number,
  label: PropTypes.string.isRequired,
  count: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  active: PropTypes.bool,
  standalone: PropTypes.bool,
  onClick: PropTypes.func,
};

export default FilterButton;
