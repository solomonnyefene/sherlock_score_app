import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import LoadingTable  from '../../app/javascript/components/loading_table';

import '@testing-library/jest-dom'
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));
jest.mock('material-icons-react', () => "");


jest.mock('../../app/javascript/components/table/components/header_row.module.scss', () => '');
jest.mock('../../app/javascript/components/table/simple.module.scss', () => '');
jest.mock('../../app/javascript/components/table/cells/actions.module.scss', () => '');
jest.mock('../../app/javascript/components/table/cells/dash.module.scss', () => '');
jest.mock('../../app/javascript/components/table/cells/blank.module.scss', () => '');
jest.mock('../../app/javascript/components/table/cells/percent.module.scss', () => '');
jest.mock('../../app/javascript/components/table/cells/donut.module.scss', () => '');
jest.mock('../../app/javascript/components/donut.module.scss', () => '');
jest.mock('../../app/javascript/lib/ui_common/score_theme.module.scss', () => '');
jest.mock('../../app/javascript/components/table/cells/number.module.scss', () => '');
jest.mock('../../app/javascript/components/table/cells/identity.module.scss', () => '');
jest.mock('../../app/javascript/components/table/cells/score_change.module.scss', () => '');


describe('LoadingTable', () => {
  const props = {
    loading:true,
    rows: 3,
    columns:[{type: '', render: () => <span>test</span>}]
  };

  it('renders correctly', () => {
    const component = renderer.create(<LoadingTable {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
