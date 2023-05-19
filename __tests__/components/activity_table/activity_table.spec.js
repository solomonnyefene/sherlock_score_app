import React from 'react';
import renderer from 'react-test-renderer';
import {screen, render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';

import ActivityTable from '../../../app/javascript/components/activity_table/components/activity_table';
import {breakdownPath as BreakdownPath  } from '../../../app/javascript/components/activity_table/routes/helpers.js';
import { spy } from 'mobx';

// components
jest.mock('../../../app/javascript/lib/stores/index.js', () => 'stores');
jest.mock('../../../app/javascript/features/date_picker/stores/models/period.js', () => 'period');
jest.mock('../../../app/javascript/features/traits/stores/collections/traits.js', () => 'traits');
jest.mock('../../../app/javascript/features/filters/stores/models/property.js', () => 'property');
jest.mock('../../../app/javascript/features/activation/stores/collections/activations', () => 'activivation');
jest.mock('../../../app/javascript/features/alerts/stores/collections/alerts', () => 'alert');
jest.mock('../../../app/javascript/features/registration/stores/collections/products.js', () => 'products');
jest.mock('../../../app/javascript/features/registration/stores/collections/registrations.js', () => 'registrations');
jest.mock('../../../app/javascript/features/segments/stores/collections/segments.js', () => 'segments');
jest.mock('../../../app/javascript/features/actions/stores/collections/actions.js', () => 'actions');
jest.mock('../../../app/javascript/features/events/stores/collections/events.js', () => 'events');
jest.mock('../../../app/javascript/features/filters/stores/models/event.js', () => 'Event');
jest.mock('../../../app/javascript/features/filters/stores/models/score.js', () => 'score');
jest.mock('../../../app/javascript/features/filters/stores/models/count.js', () => 'count');

jest.mock('../../../app/javascript/features/filters/stores/models/frequency.js', () => 'frequency');
jest.mock('../../../app/javascript/features/filters/stores/models/signed_up_at.js', () => 'signup_at');
jest.mock('../../../app/javascript/features/filters/stores/models/last_active', () => 'last_active');
jest.mock('../../../app/javascript/features/filters/stores/models/activation_rate.js', () => 'activation_rate');
jest.mock('../../../app/javascript/features/filters/stores/models/node.js', () => 'frequency');
jest.mock('../../../app/javascript/features/filters/stores/models/list.js', () => 'list');
jest.mock('../../../app/javascript/features/filters/stores/models/filter.js', () => 'filter');
jest.mock('../../../app/javascript/features/filters/stores/models/score.js', () => 'score');
jest.mock('../../../app/javascript/features/score/stores/collections/scores.js', () => 'scores');
jest.mock('../../../app/javascript/components/activity_table/containers/comparison_base.js', () => 'ComparisonBase');
jest.mock('../../../app/javascript/components/new_table/cells/company.js', () => 'company');
jest.mock('../../../app/javascript/components/new_table/cells/account_link.js', () => 'account_link');
jest.mock('../../../app/javascript/components/core/text_input.js', () => 'TextInut');
jest.mock('../../../app/javascript/features/score/stores/stores', () => "stores");


// scss modules
jest.mock('../../../app/javascript/components/trait_list.module.scss', () => "");
jest.mock('material-icons-react', () => "");
jest.mock('../../../app/javascript/components/km_select.module.scss', () => "");
jest.mock('../../../app/javascript/components/select.module.scss', () => "");
jest.mock('../../../app/javascript/components/search-field.module.scss', () => "");
jest.mock('../../../app/javascript/components/core/text_input.module.scss', () => "");
jest.mock('../../../app/javascript/components/select_multilist.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/components/column_selector.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/components/pagination.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/components/paginator.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/index.module.scss', () => "");
jest.mock('../../../app/javascript/components/activity_table/components/comparison_base.module.scss', () => "");
jest.mock('../../../app/javascript/components/activity_table/components/comparison_base.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/actions.module.scss', () => "");
jest.mock('../../../app/javascript/components/menu_dropdown.module.scss', () => "");

jest.mock('../../../app/javascript/components/new_table/cells/blank.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/identity.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/dash.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/dash.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/donut.module.scss', () => "");
jest.mock('../../../app/javascript/components/donut.module.scss', () => "");
jest.mock('../../../app/javascript/lib/ui_common/score_theme.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/expandable_link.module.scss', () => "");


jest.mock('../../../app/javascript/components/new_table/cells/icon_text.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/percent.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/rate_compare/rate_compare.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/rate_compare/tooltip.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/score_change.module.scss', () => "");
jest.mock('../../../app/javascript/components/activity_table/components/activity_table.module.scss', () => "");

describe('ActivityTable', () => {
  const props = {
    comparisonBaseName: null,
    comparisonBase: null,
    showUnscored: false,
    lookback:7 ,
    segmentId:1,
    data:[{id:1}],
    scope:'group'
  };

  it('renders correctly', () => {
    const component = renderer.create(<ActivityTable  {...props}/>).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('route helpers', () => {
    const component = renderer.create(<  BreakdownPath 
      scope="user"
      segmentId={2}
    />).toJSON();
    expect(component).toMatchSnapshot();
  });


//   it('onClick', () => {
//     const spy = jest.fn();
//     const { getByTestId } = render(
//         <ActivityTable 
//            {...props} 
//         //    onClick={spy()}
//         />
//       )
//     fireEvent.click( getByTestId ('toggle'));
      
//   });

});
