import React from 'react';
import renderer from 'react-test-renderer';
import {render, screen, fireEvent, getByTestId } from '@testing-library/react';
import {chain, result, omit } from 'underscore';

import{ LiveButton} from '../../app/javascript/components/live_button';

// common imports and mocks
import '@testing-library/jest-dom'
import '@testing-library/jest-dom'
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));

jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => '');
jest.mock('../../app/javascript/components/button_with_icon.module.scss', () => '');


describe('LiveButton', () => {

  it('renders correctly', () => {
    const component = renderer.create(<LiveButton />).toJSON();
    expect(component).toMatchSnapshot();
  });


//   it('onClick ', () => {
//     const spy = jest.fn();
//     const {getByRole} = render(<LinkInput 
//       onClick={spy()}
//       onClickApply={jest.fn()}
//     />);
        
//     fireEvent.click(getByRole('button'));
//     expect(spy).toBeCalled();
//   });

//   it('onChange', () => {
//     const spy = jest.fn();
//     const {getByTestId} = render(<LinkInput 
//       onClick={spy()}
//       setInputValue={jest.fn()}
//     />);
        
//     fireEvent.change(getByTestId('input'));
//     expect(spy).toBeCalled();
//   });



});
