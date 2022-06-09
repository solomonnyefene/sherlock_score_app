import {UseRole }from '../../app/javascript/lib/hooks/useRole';
import React from 'react';
import renderer from 'react-test-renderer';
import { render, fireEvent } from '@testing-library/react'; 


jest.mock('../../app/javascript/modals/base_modal', () => 'BaseModal');
jest.mock('../../app/javascript/components/button_with_icon', () => 'Button');

const defaultProps = {
  email: 'example@email.com',
  onConfirm: jest.fn(),
  onClose: jest.fn()
};

describe('Dialog', () => {
  it('renders correctly', () => {
    const component = renderer.create(<UseRole  />).toJSON();
    expect(component).toMatchSnapshot();
  });

//   it('Calls onClick callback', () => {
//     const onClose =  jest.fn();

//     const { getByTestId } = render(
//       <Dialog 
//        onClick={onClose()}
//        onClose={onClose()}
//    />
//     );
//     fireEvent.click(getByTestId('close-btn'));
//     expect(onClose).toHaveBeenCalledTimes(2);

//   });


});

