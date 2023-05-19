import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent } from '@testing-library/react';

// This test is for all components in the root & components/table/components directory.

import ColumnSelector from '../../../app/javascript/components/new_table/components/column_selector';
import Pagination from '../../../app/javascript/components/new_table/components/pagination';
import Paginator from '../../../app/javascript/components/new_table/components/paginator';

jest.mock('../../../app/javascript/components/select.module.scss', () => '')
jest.mock('../../../app/javascript/components/search-field.module.scss', () => '')
jest.mock('../../../app/javascript/components/core/text_input.module.scss', () => '')
jest.mock('../../../app/javascript/components/select_multilist.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/components/column_selector.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/components/pagination.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/components/paginator.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/index.module.scss', () => '')


jest.mock('../../../app/javascript/lib/ui_common/score_theme.module.scss', () => '')
jest.mock('../../../app/javascript/components/kpi_modal/components/kpi_modal.module.scss', () => '')
jest.mock('../../../app/javascript/components/donut.module.scss', () => '')
jest.mock('../../../app/javascript/components/delta.module.scss', () => '')
jest.mock('../../../app/javascript/components/metric.module.scss', () => '')
jest.mock('../../../app/javascript/components/icon_toggle.module.scss', () => '')
jest.mock('../../../app/javascript/lib/ui_common/score_theme.module.scss', () => '')
jest.mock('../../../app/javascript/components/table/cells/actions.module.scss', () => '')
jest.mock('../../../app/javascript/components/table/cells/blank.module.scss', () => '')
jest.mock('../../../app/javascript/components/table/cells/dash.module.scss', () => '')
jest.mock('../../../app/javascript/components/external_resource/components/external_resource.module.scss', () => '')
jest.mock('../../../app/javascript/components/table/cells/donut.module.scss', () => '')
jest.mock('../../../app/javascript/components/table/cells/identity.module.scss', () => '')
jest.mock('../../../app/javascript/components/table/cells/number.module.scss', () => '')
jest.mock('../../../app/javascript/components/table/cells/percent.module.scss', () => '')
jest.mock('../../../app/javascript/components/table/cells/score_change.module.scss', () => '')

jest.mock('../../../app/javascript/lib/ui_common/score_theme.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/actions.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/blank.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/dash.module.scss', () => '')
jest.mock('../../../app/javascript/components/external_resource/components/external_resource.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/donut.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/identity.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/percent.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/score_change.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/expandable_link.module.scss', () => '')
jest.mock('../../../app/javascript/components/table/cells/blank.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/icon_text.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/rate_compare/rate_compare.module.scss', () => '')
jest.mock('../../../app/javascript/components/new_table/cells/rate_compare/tooltip.module.scss', () => '')

jest.mock('../../../app/javascript/components/menu_dropdown.module.scss', () => '')


//-- models
jest.mock('../../../app/javascript/features/date_picker/stores/models/period.js', () => 'Period')
jest.mock('../../../app/javascript/features/traits/stores/collections/traits', () => 'Trait')
jest.mock('../../../app/javascript/features/filters/stores/models/property', () => 'Property')
jest.mock('../../../app/javascript/features/filters/stores/models/event.js', () => 'Event')
jest.mock('../../../app/javascript/features/filters/stores/models/score.js', () => 'Score')
jest.mock('../../../app/javascript/features/filters/stores/models/count.js', () => 'Count')
jest.mock('../../../app/javascript/features/filters/stores/models/frequency.js', () => 'Frequency')
jest.mock('../../../app/javascript/features/filters/stores/models/node.js', () => 'Node')
jest.mock('../../../app/javascript/features/filters/stores/models/list.js', () => 'List')
jest.mock('../../../app/javascript/features/filters/stores/models/filter.js', () => 'Filter')
jest.mock('../../../app/javascript/features/score/stores/collections/scores.js', () => 'Scores')
jest.mock('../../../app/javascript/features/score/stores/stores.js', () => 'Stores')

jest.mock('material-icons-react', () => "MaterialIcon");
jest.mock('../../../app/javascript/lib/stores', () => ({ injectStores: () => () => 'stores', }));
jest.mock('react-router-dom', () => ({ Link: () => () => 'Link', }));

const stores = {
  scoresStore: 'scoresStore'
};

const props = {
  cellData:{
    rowData:{},
    actions:[
      {id:1, name:'', value:3, onChange: jest.fn()},
      {id:1, name:'', value:4, onChange: jest.fn()}
    ]
  },
  select:{value:''},
  stores: stores,
  actions:[{
    key:'', value:''
  }]
}


describe('new_table/components ', () => {

  it('renders correctly', () => {
    const column_selector = renderer.create(<ColumnSelector/>).toJSON();
    expect(column_selector).toMatchSnapshot();
  });


  describe('Pagination', () => {
    it('renders correctly', () => {
        const pagination = renderer.create(<Pagination/>).toJSON();
        expect(pagination).toMatchSnapshot();
    });

    it('onPageChange', () => {
        const spy =  jest.fn();
        const {getByTestId} =  render(<Pagination
          onClick={spy()}
          _onPageChange={jest.fn()}
          onPageChangeAsync={jest.fn()}
        />);
        fireEvent.click(getByTestId('anchor'))
        expect(spy).toBeCalled();
    });
   
  });

  describe('Paginator', () => {
    it('renders correctly', () => {
        const pagination = renderer.create(<Paginator  />).toJSON();
        expect(pagination).toMatchSnapshot();
    });
  });

});










