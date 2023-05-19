import React from 'react';
import renderer from 'react-test-renderer';
import TabbedView  from '../../app/javascript/components/tabbed_view';

jest.mock('../../app/javascript/components/tabbed_view.module.scss', () => {});

describe('Tabbed view', () => {
  const defaultProps = {
    children: [],
    isActive: true,
  };

  it('renders correctly', () => {
    const component = renderer.create(<TabbedView {...defaultProps}>
         <TabbedView.Tab >
            <span>sample</span>
         </TabbedView.Tab>
        </TabbedView>).toJSON();
    expect(component).toMatchSnapshot();
  });

});
