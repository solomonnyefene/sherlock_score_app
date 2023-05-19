import React from 'react';
import renderer from 'react-test-renderer';


// For Emtpy component
import AlertTemplate from '../../../app/javascript/components/notification/index';
import Success from '../../../app/javascript/components/notification/success';
import Failure from '../../../app/javascript/components/notification/error';

jest.mock('../../../app/javascript/components/notification/error.module.scss', () => "");
jest.mock('../../../app/javascript/components/notification/index.module.scss', () => "");
jest.mock('../../../app/javascript/components/notification/success.module.scss', () => "");


jest.mock('material-icons-react', () => "MaterialIcon");
jest.mock('@fortawesome/react-fontawesome', () => "FontAwesomeIcon");

describe('Notification', () => {
  it('success', () => {
    const component = renderer.create(<Success  />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('failure', () => {
    const component = renderer.create(<Failure  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});



