import React from 'react';
import Icon from './core/icon';

// Public: Display the owner name and provide a way to modify the
//         configuration of the value.
//
//         We want a way of displaying the owner associated to an account
//         or user.
//
// name      - A String for the name of the owner.
// nameTrait - A String for the name of the trait being used to populate
//             the owner name.
//
// Return React.Node
export const OwnerName = ({ name, nameTrait }) => {
  const [visible, setVisible] = React.useState(false);
  return (
    <div className="relative">
      <div className="border-solid border-b border-gray-300 px-6 py-4 flex flex-1 justify-between">
        <p>Owner</p>
        <div className="flex">
          <p className="font-bold mr-2">{name}</p>
          <button
            className="outline-none focus:outline-none"
            onClick={() => setVisible(!visible)}
          >
            <Icon className="text-sherlockBlue" icon={Icon.EDIT} />
          </button>
        </div>
      </div>
      <div
        className={[
          !visible ? 'opacity-0' : 'opacity-100',
          'absolute right-0',
          'bg-white',
          'border border-gray-400 border-solid rounded',
          'mr-1 p-4 -mt-1',
          'shadow-lg',
          'transition-opacity ease-in-out duration-300',
          'w-4/5',
          'z-50'
        ].join(' ')}
      >
        <h4 className="text-base font-bold mb-4">Edit Owner</h4>
        <form>
          <label className="flex mb-4">
            <input checked name="trait" type="radio" value="automatic" />
            <div className="ml-2">
              <p className="text-sm">Automatically set by trait</p>
              <p className="text-xs mt-1">
                Currently set by trait <strong>{nameTrait}</strong>
              </p>
            </div>
          </label>
        </form>
      </div>
    </div>
  );
};
