import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import IconToggle  from '../../app/javascript/components/icon_toggle';
jest.mock('../../app/javascript/components/icon_toggle.module.scss', () => '');
jest.mock('@fortawesome/react-fontawesome', () => ({FontAwesomeIcon: ()=>'FontAwesomeIcon'}));

  describe('IconToggle', () => {
    const props = {
        icons:[{key:'', icon:''}]
    }
    it('renders correctly', () => {
        const component = renderer.create(<IconToggle
            icons={[{name:''}]}
        />).toJSON();
        expect(component).toMatchSnapshot();
      });
      it('onClick', () => {
        const spy = jest.fn();
        const {getByTestId} = render(<IconToggle   
            {...props}
            icons={[{key:'', onClick: jest.fn()}]}
            handleClick={jest.fn()}
            onClick={spy()}
       />)
       fireEvent.click(getByTestId('link'));
        expect(spy).toBeCalled();
      });
  })
