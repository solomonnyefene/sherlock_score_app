import React from 'react';
import renderer from 'react-test-renderer';
import { render, screen, fireEvent } from '@testing-library/react'; 
import { ScorePermissions } from '../../app/javascript/components/score_permissions';

// jest.mock('../../app/javascript/api', () => ({ get: () => {} }));
jest.mock('../../app/javascript/components/loading_dots', () => 'Loading');
jest.mock(
  '../../app/javascript/features/traits/stores/traits',
  () => 'traitsStore'
);
jest.mock('react-select', () => 'Select');

const defaultProps = {
  api: jest.fn(),
  score:{id:1},
  account:{id:1},
  api:()=>{},
  users: [
    {
      id: 1,
      email: 'test1@email.com',
      permission: 'no-access',
      score_permissions:[{score_id:1}]

    },
    {
      id: 2,
      email: 'test2@email.com',
      permission: 'view-prifile',
      score_permissions:[{score_id:1}]

    },
  ],
  INPUT_FIELDS:[{value:'view_edit_profile', role:'member'}],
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
  it('when status = loading', () => {
    const component = renderer
      .create(<ScorePermissions {...defaultProps} status="loading" />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });

  it('handleSelect', async () => {
    const spy = jest.fn();
    const {getAllByRole} = render(<ScorePermissions 
      {...defaultProps} 
      onChange={spy()}
      status="loading"
       />);
    fireEvent.click(getAllByRole('radio')[0]);
    expect(spy).toBeCalled();
  });
});


