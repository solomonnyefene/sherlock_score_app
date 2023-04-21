import React from 'react';
import renderer from 'react-test-renderer';
import Tabs from '../../app/javascript/components/tabs';

jest.mock('../../app/javascript/components/tabs.module.scss', () => 'styles');

describe('Tabs', () => {
  const defaultProps = {
     tabs: [{key: 'account', render: ()=>{}}],
     activeTab: {}
  };

  it('renders correctly', () => {
    const component = renderer.create(<Tabs {...defaultProps}/>).toJSON();
    expect(component).toMatchSnapshot();
  });

});
