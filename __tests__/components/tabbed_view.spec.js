import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId, getByRole } from '@testing-library/react';

import TabbedView  from '../../app/javascript/components/tabbed_view';

jest.mock('../../app/javascript/components/tabbed_view.module.scss', () => "");

describe('Tabbed view', () => {
  const defaultProps = {
    children: [{hidden: false, props:{tab:''}}],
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

  it('Input actions', () => {
    const spy =  jest.fn();
    const {getByTestId} =  render(<TabbedView {...defaultProps} 
         onClick={spy()}
         setActiveTab={jest.fn()}
        />);
    fireEvent.input(getByTestId('span'))
    expect(spy).toBeCalled();
  });
});
