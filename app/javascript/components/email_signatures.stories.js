import { Signatures as Component } from './email_signatures';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';

const defaultProps = {
  members: [
    {
      id: 1,
      email: 'test1@email.com',
      signature: undefined
    },
    {
      id: 2,
      email: 'test2@email.com',
      signature: undefined
    }
  ],
  onSubmit: () => {}
};

export const EmailSignatures = () => (
  <MemoryRouter>
    <Component {...defaultProps} />
  </MemoryRouter>
);

export default {
  title: 'System|Molecules|EmailSignatures'
};
