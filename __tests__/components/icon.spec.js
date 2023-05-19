import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Icon  from '../../app/javascript/components/icon';
jest.mock('../../app/javascript/components/icon.module.scss', () => '');

  describe('Icon', () => {
    it('when type = object', () => {
        const component = renderer.create(<Icon 
            icon={{name:''}}
        />).toJSON();
        expect(component).toMatchSnapshot();
      });
      it('when type = string', () => {
        const component = renderer.create(<Icon 
            icon='edit'
        />).toJSON();
        expect(component).toMatchSnapshot();
      });
  })
