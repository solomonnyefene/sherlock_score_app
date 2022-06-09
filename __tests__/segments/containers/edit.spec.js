import React from 'react';
import renderer from 'react-test-renderer';
import { render, fireEvent } from '@testing-library/react'; 

import EditContainer from './../../../app/javascript/features/users/containers/index/index'

jest.mock('../../../app/javascript/lib/stores/collection', () => 'collection');
jest.mock('../../../app/javascript/components/activity_table/containers/activity_table', () => 'ActivityTab');
jest.mock('../../../app/javascript/components/button_with_icon', () => 'Button');
jest.mock('../../../app/javascript/decorators/simple_lookup', () => 'SimpleLookup');
jest.mock('../../../app/javascript/components/modal', () => 'Modal');

jest.mock('./../../../app/javascript/features/segments/containers/edit/edit', () => 'Edit');
jest.mock('./../../../app/javascript/features/users/components/index/index', () => 'Index');


jest.mock('../../../app/javascript/components/card.module.scss',() => ({}));
jest.mock('../../../app/javascript/components/menu_dropdown.module.scss',() => ({}));


describe('Edit component', () => {

 it('renders corrently', () => {
    const component = renderer.create(
          <EditContainer/>
      )
      .toJSON();
    expect(component).toMatchSnapshot();
  });

});


