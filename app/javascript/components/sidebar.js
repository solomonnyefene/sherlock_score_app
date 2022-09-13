import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const Sidebar = ({items}) => (
  <div className="border-t border-solid border-gray-400">
    {items.map(item => (
      <SideBarItem 
        key={item.name} 
        name={item.name} 
        checked={item.done}
        onClick={item.onClick}
      />
    ))}
  </div>
);

const SideBarItem = ({ checked, name, onClick }) => (
  <div style={{width:'300px', cursor: onClick && 'pointer'}} 
    className="bg-white border-b border-l border-r border-solid border-gray-400 p-4 flex items-center"
    onClick={()=>onClick()}
  >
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
    {  console.log('CHECKED', checked)}
    <div className="flex flex-1 text-lg font-bold">{name}</div>
  </div>
);

export default Sidebar;