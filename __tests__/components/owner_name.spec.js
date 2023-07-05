import React from 'react';
import renderer from 'react-test-renderer';
import {screen, render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom'

import { OwnerName } from '../../app/javascript/components/owner_name';

jest.mock('../../app/javascript/components/core/icon', () => 'Icon');
jest.mock('react-router-dom', () => ({ Link: () => 'Link' }));
jest.mock('react-tooltip', () => 'ReactTooltip');
jest.mock('react-select', () => 'Select');

describe('OwnerName', () => {
  const props = {
    name: 'Example Name',
    open: false,
    isPermitted: true
  };

  let windowSpy;

  beforeEach(() => {
    windowSpy = jest.spyOn(window, "window", "get");
  });

  afterEach(() => {
    windowSpy.mockRestore();
  });


  it('renders correctly', () => {
    const component = renderer.create(<OwnerName
          {...props}
        />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('with production', () => {
    const component = renderer.create(<OwnerName
          {...props}
        />).toJSON();
    expect(component).toMatchSnapshot();
  });


//   it('toggle dropdown', () => {
//     const spy = jest.fn();
//   const {getByTestId} = render(<OwnerName
      
//       open={false}
//       onClick={spy()}
//     />);
//   fireEvent.click(getByTestId('el'))
//  expect(spy).toBeCalled();
// });

});
