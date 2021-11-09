import { useContext } from 'react';
import {
  PermissionsContext,
  UserContext,
  ScorePermissionsContext,
} from '../context';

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
  const permissions = useContext(PermissionsContext);
  const score_permissions = useContext(ScorePermissionsContext);
  const checkPermission = (action) => {
    // return true;
    if (Array.isArray(action)) {
      return action.map(checkPermission);
    }

    if (!features?.acl) {
      return true;
    }

    if (role === 'owner') return true;

    const role_permissions = permissions[role];

    if (role_permissions && role_permissions.includes(action)) {
      return true;
    }

    return false;
  };
  const checkScorePermission = (score_id, action) => {
    if (typeof score_id === 'object') {
      if (score_id != null && score_id != undefined) {
        score_id = score_id.id;
      }
    }
    if (Array.isArray(action)) {
      return action.map((act, index) => {
        return checkScorePermission(score_id, act);
      });
    }
    if (score_id == null || score_id == undefined) {
      return true;
    }

    if (role === 'owner') return true; // Grant All Permissions if user is owner

    var current_score_permission = score_permissions[score_id];

    if (!current_score_permission) {
      return false;
    }
    if (current_score_permission['no_access'] == true) {
      return false;
    }
    return current_score_permission[action];
  };

  return { checkPermission, checkScorePermission };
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
