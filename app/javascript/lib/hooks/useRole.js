import { useContext } from 'react';
import { UserContext } from '../context';

const temporaryPermissions = {
  manager: [],
  member: [],
  owner: [],
};

// Public: A custom hook to provide the functionality to check if logged
//         user role has the permissions to use some area of the system.
//
// checkPermission - Function to check if the user role can do the passed
//                   action or actions. Recieves an action as string or
//                   array of strings to check in permissions object list.
//
// Returns Object
export const useRole = () => {
  const { features, role } = useContext(UserContext);

  const checkPermission = (action) => {
    if (Array.isArray(action)) {
      return action.map(checkPermission);
    }

    if (!features?.acl) {
      return true;
    }

    if (role === 'owner') return true;

    const permissions = temporaryPermissions[role];
    if (permissions && permissions.includes(action)) {
      return true;
    }

    return false;
  };

  return { checkPermission };
};

// Public: HOC used to pass useRole hook data to class components.
//
// Returns <React.Node>
export const withUseRole = (Component) => {
  return (props) => {
    const hookValues = useRole();
    return <Component {...props} {...hookValues} />;
  };
};
