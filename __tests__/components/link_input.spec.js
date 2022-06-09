import LinkInput from '../../app/javascript/components/link_input';
import React from 'react';
import renderer from 'react-test-renderer';
require('jest-fetch-mock').enableMocks();
import { render, fireEvent } from '@testing-library/react'; 

jest.mock('react-gravatar', () => 'Gravatar');
jest.mock('../../app/javascript/components/button_with_icon', () => 'ButtonWithIcon');


fetch.mockResponse({ ok: false });

describe('Avatar', () => {
 

  describe('without an email', () => {
    it('renders correctly', () => {
    const  component = renderer
        .create(<LinkInput  />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  it('Calls onGhange callback', () => {
    const onChangeSpy =  jest.fn();
    const { getByTestId } = render(
      <LinkInput   onChange={onChangeSpy('j')}
   />
    );
  fireEvent.click(getByTestId('link-input'));
  expect(onChangeSpy).toHaveBeenCalledTimes(1);
  });
  it('Calls onClick callback', () => {
    const onClickSpy =  jest.fn();
    const onClickApply = jest.fn();
    const { getByTestId } = render(
      <LinkInput  
       onClick={onClickSpy(()=>onClickApply())}
   />
    );
    fireEvent.click(getByTestId('link-btn'));
    expect(onClickSpy).toHaveBeenCalledTimes(1);
  });
});
