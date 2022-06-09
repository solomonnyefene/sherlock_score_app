import React, { useState } from 'react';
import Toggle from 'react-toggle';
import TextEditor from './text_editor';

const Card = ({ active = false, description, onContentChange, title }) => {
  const handleToggle = () => {
    onContentChange({ active: !active, description });
  };

  return (
    <div className="flex flex-col justify-between border border-gray-400 border-solid shadow-md">
      <div className="flex items-center justify-start p-6">
        <Toggle data-testid="toggle-element"  checked={active} onChange={handleToggle} />
        <div className="ml-4">{title}</div>
      </div>
      {active && (
        <div className="flex flex-col justify-between p-6 border-t border-gray-400 border-solid">
          <p className="self-start mb-4">
            Show this message if an account has NOT met the activation condition
          </p>
          <TextEditor
            className="h-20"
            data-testid='onchange'
            content={description}
            height="100px"
            noTitle
            onChange={(content) =>
              onContentChange({ active, description: content })
            }
          />
        </div>
      )}
    </div>
  );
};

export default Card;
