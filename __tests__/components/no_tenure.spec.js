import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import NoTenure  from '../../app/javascript/components/no_tenure';
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => '');
jest.mock('../../app/javascript/components/help_text.module.scss', () => '');


describe('GroupButtun', () => {
  const props = {
    loading:true
  };

  it('renders correctly', () => {
    const component = renderer.create(<NoTenure {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

//   it('onClick', () => {
//     const spy = jest.fn();
//     const {getByTestId} = render(<GroupButton 
//          {...props}
//          onClick={spy()}/>);
//     fireEvent.click(getByTestId('btn'));
//     expect(spy).toBeCalled();
//   });

});
