import React from 'react';
import renderer from 'react-test-renderer';
import { render, fireEvent } from '@testing-library/react'; 
import { ScorePermissions } from '../../app/javascript/components/score_permissions';

jest.mock('../../app/javascript/api', () => ({ get: () => {} }));
jest.mock('../../app/javascript/components/loading_dots', () => 'Loading');
jest.mock(
  '../../app/javascript/features/traits/stores/traits',
  () => 'traitsStore'
);
jest.mock('react-select', () => 'Select');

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

describe('ScorePermissions', () => {
  it('renders correctly', () => {
    const component = renderer
      .create(<ScorePermissions {...defaultProps} />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('ScorePermissions', () => {
  it('renders correctly', () => {
    const component = renderer
      .create(<ScorePermissions {...defaultProps} />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});


