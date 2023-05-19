import React from 'react';
import renderer from 'react-test-renderer';
import {screen, render, fireEvent, getByTestId } from '@testing-library/react';
import ComparisonBase  from '../../../app/javascript/components/activity_table/components/comparison_base';
jest.mock('../../../app/javascript/components/activity_table/components/comparison_base.module.scss', () => '')
jest.mock('material-icons-react', () => "");
jest.mock('../../../app/javascript/components/km_select.module.scss', () => '')


const props = {
    options:[{
        key:'test', value:'test'
    }]
};
describe('ComparisonBase', () => {
    it('renders correctly', () => {
    const component = renderer.create(<ComparisonBase {...props}/>).toJSON();
    expect(component).toMatchSnapshot();
    });
})