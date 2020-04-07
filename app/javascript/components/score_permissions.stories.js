import { ScorePermissions as Component } from './score_permissions';
import React from 'react';

const defaultProps = {
  users: [
    {
      id: 1,
      email: 'test1@email.com',
      permission: 'no-access',
    },
    {
      id: 2,
      email: 'test2@email.com',
      permission: 'view-prifile',
    },
  ],
  onSave: () => {},
};

export const ScorePermissions = () => <Component {...defaultProps} />;

export default {
  title: 'System|Molecules|ScorePermissions',
};
