import Icon from './core/icon';
import React from 'react';
import ReactTooltip from 'react-tooltip';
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
      <div className="group border-solid border-b border-gray-300 px-6 py-4 flex flex-1 justify-between">
        <p>Owner</p>
        <div className="flex">
          <p className="font-bold mr-2">{name}</p>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Link to="/sherlock-settings/owners" data-tip data-for="owner-link">
              <Icon className="text-black ml-1" icon={Icon.COG} />
            </Link>
          </div>
          <ReactTooltip
            id="owner-link"
            place="bottom"
            type="dark"
            effect="solid"
          >
            <p className="px-2 py-1">Account owner trait settings</p>
          </ReactTooltip>
        </div>
      </div>
    </div>
  );
};

export default OwnerName;
