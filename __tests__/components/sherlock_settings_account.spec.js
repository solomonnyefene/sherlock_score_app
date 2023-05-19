import React from 'react';
import Component from '../../app/javascript/components/sherlock_settings_account';
import renderer from 'react-test-renderer';
import {  } from '../../app/javascript/lib/context';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';

jest.mock( '../../app/javascript/components/button_with_icon.js',() => 'ButtonWithIcon');
jest.mock('../../app/javascript/features/account_settings/containers/account_settings.js', () => 'AccountSettings');
jest.mock('../../app/javascript/collections//base_collection.js', () => 'BaseCollection');
jest.mock('../../app/javascript/models/base_model.js', () => 'BaseModel');
jest.mock('../../app/javascript/components/badges.js', () => 'Badges');
jest.mock('../../app/javascript/components/page_title.js', () => 'PageTitle');
jest.mock('../../app/javascript/components/page_header.js', () => 'PageHeader');
jest.mock('../../app/javascript/components/sherlock_settings_header.js', () => ({SherlockSettingsHeader: ()=> "SherlockSettingsHeader"}));


jest.mock('../../app/javascript/models/product.js', () => 'product');

jest.mock('../../app/javascript/components/page_header.module.scss', () => "");
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => "");
jest.mock('../../app/javascript/components/truncated_text.module.scss', () => "");
jest.mock('../../app/javascript/components/core/icon.module.scss', () => "");
jest.mock('../../app/javascript/components/page_title.module.scss', () => "");
jest.mock('material-icons-react', () => "MaterialIcon")

describe('SherlockSettingsAccount', () => {
  const defaultProps = {
   scoresStore:{
    currentScore :{
      load: jest.fn()
    }
   },
   window:{Score:{scores:[]}}
  };
  it('renders correctly', () => {
    const component = renderer
      .create(
          <Component {...defaultProps}
             onSave={jest.fn()}
             handleSave={jest.fn()}
           />
      )
      .toJSON();
    expect(component).toMatchSnapshot();
  });

  it('onSave', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Component 
       {...defaultProps}
       onSave={spy()}
       handleSave={jest.fn()}
    />);
    fireEvent.click(getByTestId('el'))
    console.log('DDDD')
    expect(spy).toBeCalled();
    // const component = renderer
    //   .create(
    //       <Component {...defaultProps}
    //          onSave={jest.fn()}
    //          handleSave={jest.fn()}
    //        />
    //   )
    //   .toJSON();
    // expect(component).toMatchSnapshot();
  });
});
