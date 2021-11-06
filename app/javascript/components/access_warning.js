import React from 'react';
import { Link } from 'react-router-dom';

// Public: Show a customisable message just below the element on mouse hover.
//
//         For adding ACL to our UI, we want a way to tell the user that an
//         action is restricted and any steps that they can take to change
//         that.
//
//         This component renders a message that appears when hovering over the
//         wrapped element.
//
// action   - String for the action that the user is trying to do.
// children - A React.Node to be wrapped with the warning.
// position - A String for alignment of the message, can be one of 'center',
//            'start' or 'end'.
//
// Returns React.Node
const AccessWarning = ({
  action = 'do this',
  children,
  position = 'center',
}) => (
  <div className="group">
    {children}
    <div
      className={`flex-col hidden items-${position} opacity-0 group-hover:flex group-hover:opacity-100 whitespace-normal`}
    >
      <div className="absolute bg-white border border-solid border-gray-300 p-4 text-center w-64 z-10">
        You don't have access to {action}. Please ask{' '}
        <Link className="text-blue-600" to="/my-account/team">
          your team manager or owner
        </Link>{' '}
        for access.
      </div>
    </div>
  </div>
);

export default AccessWarning;
