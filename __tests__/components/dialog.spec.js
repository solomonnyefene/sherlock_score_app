import Dialog from '../../app/javascript/components/dialog';
import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import { noop } from 'lodash';

jest.mock('../../app/javascript/components/modal.js', () => 'Modal');




describe('Dialog', () => {

  const props = {
    actions:[
      {
        onClick: () => {
          onClose();
          onConfirm();
        },
        text: 'Confirm',
        variant: 'primary',
      },
      {
        onClick: () => {
          onClose();
          onCancel();
        },
        text: 'Cancel',
        variant: 'normal',
      }
    ],
    message:'test',
    onCancel: noop,
    onClose: jest.fn(),
    onConfirm:jest.fn(),
    opened: true,
    title: 'test',
    body: <duv>jj</duv>
  };
  


  it('renders correctly', () => {
    const component = renderer.create(<Dialog {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('actions', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Dialog   
       onClose={spy()}
       {...props}
     />);
    fireEvent.click(getByTestId('modal'));

    expect(spy).toBeCalled()
  });
});
