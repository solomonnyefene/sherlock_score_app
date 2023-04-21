import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Well from '../../app/javascript/components/well';
jest.mock('../../app/javascript/components/icon', ()=> 'Icon');
jest.mock('../../app/javascript/components/title', ()=> 'Title');
jest.mock('../../app/javascript/components/icon.module.scss', ()=> '')

describe('Truncated text', () => {
  const props = {
    collapsible:false,
    title:'test',
    collapsed: false  ,
    footer: 'footer',
    Headers: 'header',
    children:""
 }
  it('renders correctly', () => {
    const component = renderer.create(<Well {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('onClick', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Well {...props} onClick={spy()} />);
    fireEvent.click(getByTestId('btn'));
    expect(spy).toBeCalled();
  });

});
