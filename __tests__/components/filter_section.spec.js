import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import FilterSection  from '../../app/javascript/components/filter_section';

jest.mock('../../app/javascript/components/page_header.module.scss', () => '');
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));
jest.mock('material-icons-react', () => "");
jest.mock('./../../public/drag.png', () => "drag");
jest.mock('../../app/javascript/components/filter_section.module.scss',  () => '')


describe('FilterSection', () => {
  const props = {
    filterOptions: [{id:1, name:'test', label:'test', count:2}],
    sectionTitle: 'test',
    showNavigation : false
  };

  it('renders correctly', () => {
    const component = renderer.create(<FilterSection {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when is custom segment', () => {
    const component = renderer.create(<FilterSection {...props} isCustom={true} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
