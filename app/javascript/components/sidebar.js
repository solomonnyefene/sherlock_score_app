import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const SideBarItem = ({ checked, name }) => (
  <div className="bg-white border-b border-solid border-gray-400 p-4 flex items-center">
    <div
      className={[
        'bg-gray-400',
        'flex items-center justify-center',
        'leading-none text-white text-xs text-center',
        'mr-2 w-6 h-6',
        'rounded-full',
        `${checked ? 'bg-sherlockBlue' : ''}`
      ].join(' ')}
    >
      <FontAwesomeIcon icon="check" />
    </div>
    <div className="flex flex-1 text-lg font-bold">{name}</div>
  </div>
);

const Sidebar = ({ items, showHelp }) => (
  <>
    <div className="border border-solid border-gray-400">
      {items.map(item => (
        <SideBarItem key={item.name} name={item.name} checked={item.done} />
      ))}
    </div>
    {showHelp && (
      <div className="mt-4">
        <a
          href="https://support.sherlockscore.com/en/articles/3691022-sherlock-workflows"
          target="_blank"
          className="font-bold text-sherlockBlue"
        >
          Questions about actions?
        </a>
      </div>
    )}
  </>
);

export default Sidebar;
