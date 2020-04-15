import React, { useState } from 'react';
import Toggle from 'react-toggle';
import TextEditor from 'features/emails/components/show/content/text_editor';

const Card = ({ description, onContentChange, title }) => {
  const [opened, setOpened] = useState(Boolean(description));
  const handleChange = (content) => onContentChange(content);

  return (
    <div className="flex flex-col border border-solid border-gray-400 justify-between shadow-md">
      <div className="flex items-center justify-start p-6">
        <Toggle checked={opened} onChange={() => setOpened(!opened)} />
        <div className="ml-4">{title}</div>
      </div>
      {opened && (
        <div className="flex flex-col p-6 justify-between border-t border-solid border-gray-400">
          <span className="mb-4 self-start">
            Show this message if an account has NOT met the activation condition
          </span>
          <TextEditor
            className="h-20"
            content={description}
            height="100px"
            noTitle
            onChange={handleChange}
          />
        </div>
      )}
    </div>
  );
};

export default Card;
