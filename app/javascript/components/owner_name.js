import React from 'react';

export const OwnerName = ({ name }) => (
  <div className="border-solid border-b border-gray-300 px-6 py-4 flex flex-1 justify-between">
    <p>Owner</p>
    <p className="font-bold">{name}</p>
  </div>
);
