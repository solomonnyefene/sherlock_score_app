import Icon from './core/icon';
import React from 'react';
import { Link } from 'react-router-dom';

// Public: Display the owner name and provide a link to the settings page
//         to modify the configuration of the value.
//
// name      - A String for the name of the owner.
//
// Return React.Node
export const OwnerName = ({ name }) => {
  return (
    <div className="relative">
      <div className="border-solid border-b border-gray-300 px-6 py-4 flex flex-1 justify-between">
        <p>Owner</p>
        <div className="flex">
          <p className="font-bold mr-2">{name}</p>
          <Link to="/sherlock-settings/owners">
            <Icon className="text-black ml-1" icon={Icon.COG} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OwnerName;
