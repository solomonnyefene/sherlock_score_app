import React from 'react';
import renderer from 'react-test-renderer';

// This test is for all components in the components/table/cells directory.

import Actions from '../../../app/javascript/components/new_table/cells/actions';
import Blank from '../../../app/javascript/components/new_table/cells/blank';
import Bold from '../../../app/javascript/components/new_table/cells/bold';
import Dash from '../../../app/javascript/components/new_table/cells/dash';
import Donut from '../../../app/javascript/components/new_table/cells/donut';
import identity from '../../../app/javascript/components/new_table/cells/identity';
import Normal from '../../../app/javascript/components/new_table/cells/normal';
import Number from '../../../app/javascript/components/new_table/cells/number';
import Percent from '../../../app/javascript/components/new_table/cells/percent';
import PercentChange from '../../../app/javascript/components/new_table/cells/percent_change';
import ScoreChange from '../../../app/javascript/components/new_table/cells/score_change';
import Event from '../../../app/javascript/components/new_table/cells/event.js';
import ExpandableLink from '../../../app/javascript/components/new_table/cells/expandable_link';
import IconText from '../../../app/javascript/components/new_table/cells/icon_text';
import Company from '../../../app/javascript/components/new_table/cells/company';
import RateCompare from '../../../app/javascript/components/new_table/cells/rate_compare/rate_compare';
import Tooltip from '../../../app/javascript/components/new_table/cells/rate_compare/tooltip';

import {render, fireEvent } from '@testing-library/react';
import Identity from '../../../app/javascript/components/table/cells/identity';
import { linkTo } from '@storybook/addon-links';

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


describe('Table/cessls/Action ', () => {

  it('renders correctly', () => {
    const actions = renderer.create(<Actions {...props}  />).toJSON();
    const boldcomp = renderer.create(<Bold   />).toJSON();
    const blank = renderer.create(<Blank {...props}  />).toJSON();
    const dash = renderer.create(<Dash {...props}  />).toJSON();
    const donut = renderer.create(<Donut {...props}  />).toJSON();
    const identity = renderer.create(<Identity {...props}  />).toJSON();
    const number = renderer.create(<Number {...props}  />).toJSON();
    const normal = renderer.create(<Normal cellData={['']}   />).toJSON();
    const percent = renderer.create(<Percent cellData={['']}   />).toJSON();
    const percentChange = renderer.create(<PercentChange cellData={['']}   />).toJSON();
    const scoreChange = renderer.create(<ScoreChange cellData={['']}   />).toJSON();
    const event = renderer.create(<Event value={{id:1, name:''}} onClick={jest.fn()}   />).toJSON();
    const icon_text = renderer.create(<IconText value={{id:1, name:''}} onClick={jest.fn()}   />).toJSON();
    const company = renderer.create(<Company 
        value={{id:1, display_name:'test', name:'test'}} onClick={jest.fn()} 
        scoresStore="" 
   />).toJSON();

    expect(actions).toMatchSnapshot();
    expect(boldcomp).toMatchSnapshot();
    expect(blank).toMatchSnapshot();
    expect(dash).toMatchSnapshot();
    expect(donut).toMatchSnapshot();
    expect(identity).toMatchSnapshot();
    expect(number).toMatchSnapshot();
    expect(normal).toMatchSnapshot();
    expect(percent).toMatchSnapshot();
    expect(percentChange).toMatchSnapshot();
    expect(scoreChange).toMatchSnapshot();
    expect(event).toMatchSnapshot();
    expect(icon_text).toMatchSnapshot();

  });

  describe('expandableLink', () => {
    const expandable_link = renderer.create(<ExpandableLink 
        text="test" linkTo="" onExpandClick={jest.fn()}
    />).toJSON();

    it('renders correctly', () => {
        expect(expandable_link).toMatchSnapshot();
    })
    it('onMouseLeave, onMouseEnter', () => {
        const spy = jest.fn();
        const {getByTestId} = render(
            <ExpandableLink 
             onMouseLeave={spy()}
             onMouseEnter={spy()}
            />
        )
        fireEvent.mouseEnter(getByTestId('div'));
        fireEvent.mouseLeave(getByTestId('div'));
        expect(spy).toBeCalled()
    })
  })

  describe('Rate_compare & ', () => {
    const rate_compare= renderer.create(<RateCompare
        text="test" linkTo="" onExpandClick={jest.fn()}
    />).toJSON();

    const tooltip = renderer.create(<Tooltip
        text="test" linkTo="" onExpandClick={jest.fn()}
    />).toJSON();

    it('renders correctly', () => {
        expect(rate_compare).toMatchSnapshot();
        expect(tooltip).toMatchSnapshot();
    })
   
  })


});










