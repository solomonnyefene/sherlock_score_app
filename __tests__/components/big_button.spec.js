import BigButton from '../../app/javascript/components/big_button';
import React from 'react';
import renderer from 'react-test-renderer';
import { render, fireEvent } from '@testing-library/react'; 

jest.mock('../../app/javascript/components/body', () => 'Body');
jest.mock('../../app/javascript/components/big_button.module.scss', () => ({}));
jest.mock('../../app/javascript/util/track', () => ({
  track: () => jest.fn()
}));

const defaultProps = {
  description: 'This is a description',
  title: 'Example'
};

describe('BigButton', () => {
  it('renders correctly', () => {
    const component = renderer.create(<BigButton {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  describe('with a coming soon badge', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(<BigButton {...{ ...defaultProps, badge: 'coming-soon' }} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with a premium badge', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(<BigButton {...{ ...defaultProps, badge: 'premium' }} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  test("should call handleClick ", () => {
     const handleClickSpy= jest.fn();
     const onSelectSpy = jest.fn();
     const { getByTestId } = render(
         <BigButton 
            onSelect={onSelectSpy}
            handleClick={handleClickSpy('premium')} 
        />
       );
     fireEvent.click(getByTestId('id'));
     expect(handleClickSpy).toHaveBeenCalled();
  });
  
});
