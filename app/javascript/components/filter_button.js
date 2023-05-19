import React from 'react';
import classnames from 'classnames';
import MaterialIcon from 'material-icons-react';
import PropTypes from 'prop-types';
import isNil from 'lodash/isNil';
import { numeric } from '../util/format';
import drag from './../../../public/drag.png'

const DragIconStyle = {
  height:'20px',
  marginLeft:'5px',
  marginTop:'-3px',
  opacity:'0.8',
  background:'#ecf0f1'
}

const FilterButton = ({
  active,
  className,
  count,
  id,
  label,
  onClick,
  onDelete,
  standalone,
  indicateDraggable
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
    <div  style={{cursor:'cross' }} className={containerClasses} onClick={() => onClick(id)}>
      <div className={buttonClasses}>
        {indicateDraggable &&  <img src={drag} style={DragIconStyle} />  }
        
        <div className="flex-1 ml-2">{label}</div>
        <div style={{marginLeft:'30px'}}>{isNil(count) ? '-' : numeric(count)}</div>
        {onDelete && (
          <div
            data-testid="delete-btn"
            className="opacity-0 group-hover:opacity-100 transition duration-100 ease-out "
            onClick={handleDelete}  >
            &nbsp; &nbsp; &nbsp;<MaterialIcon icon="close" size={16} />
          </div>
        )}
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
