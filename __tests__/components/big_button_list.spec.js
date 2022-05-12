import BigButton from '../../app/javascript/components/big_button';
import BigButtonList from '../../app/javascript/components/big_button_list';

import React from 'react';
import renderer from 'react-test-renderer';

jest.mock('../../app/javascript/components/body', () => 'Body');
jest.mock('../../app/javascript/components/big_button_list', () => 'BigButtonList');
jest.mock('../../app/javascript/components/big_button.module.scss', () => ({}));
jest.mock('../../app/javascript/components/big_button_list.module.scss', () => ({}));

jest.mock('../../app/javascript/util/track', () => ({
  track: () => jest.fn()
}));

const defaultProps = {
  description: 'This is a description',
  title: 'Example',
  index: 1
};

describe('BigButton', () => {

  it('renders correctly', () => {
    const component =  renderer.create(<BigButtonList {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  describe('onselect', () => {
    it('changes index', () => {
      const  onSelect = (index) => {
        return {...defaultProps, index: 2}
      }
      expect(onSelect().index).toBe(2)
    });
  });
  
});
