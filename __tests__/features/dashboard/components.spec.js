import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import ConfigureAccounts from '../../../app/javascript/features/dashboard//components/configure_accounts';
import Dashboard from '../../../app/javascript/features/dashboard//components/dashboard';
import TopUsers from '../../../app/javascript/features/dashboard//components/top_users';
import EventBreakdown from '../../../app/javascript/features/dashboard//components/event_breakdown';
import ScopedList from '../../../app/javascript/features/dashboard//components/scoped_list';
import BarChart from '../../../app/javascript/features/dashboard//components/loading/bar_chart';
import ChartWIthTabs from '../../../app/javascript/features/dashboard//components/loading/chart_with_tabs';
import ScopedListView from '../../../app/javascript/features/dashboard//components/scoped_list_view';

jest.mock('../../../app/javascript/features/date_picker/components/date_picker.module.scss', () => "");
jest.mock('../../../app/javascript/features/humanize/components/humanize.module.scss', () => "");

jest.mock('../../../app/javascript/features/dashboard/components/configure_accounts.module.scss', () => "");
jest.mock('../../../app/javascript/features/dashboard/components/dashboard.module.scss', () => "");
jest.mock('../../../app/javascript/features/dashboard/components/event_breakdown.module.scss', () => "");
jest.mock('../../../app/javascript/features/dashboard/components/scoped_list.module.scss', () => "");
jest.mock('../../../app/javascript/features/dashboard/components/loading//summary.module.scss', () => "");

jest.mock('../../../app/javascript/components//button.module.scss', () => "");
jest.mock('../../../app/javascript/components/icon.module.scss', () => "");
jest.mock('../../../app/javascript/components/empty_state.module.scss', () => "");
jest.mock('../../../app/javascript/components/bar_chart.module.scss', () => "");
jest.mock('../../../app/javascript/features/dashboard/components/loading/chart_with_tabs.module.scss', () => "");

jest.mock('../../../app/javascript/lib/ui_common/score_theme.module.scss', () => "");
jest.mock('../../../app/javascript/components/donut.module.scss', () => "");
jest.mock('../../../app/javascript/components/delta.module.scss', () => "");
jest.mock('../../../app/javascript/components/metric.module.scss', () => "");
jest.mock('../../../app/javascript/components/icon_toggle.module.scss', () => "");
jest.mock('../../../app/javascript/components/kpi.module.scss', () => "");
jest.mock('../../../app/javascript/components/loading_dots.module.scss', () => "");
jest.mock('../../../app/javascript/components/banner.module.scss', () => "");
jest.mock('../../../app/javascript/components/select.module.scss', () => "");
jest.mock('../../../app/javascript/components/tabs.module.scss', () => "");

jest.mock('../../../app/javascript/components/search-field.module.scss', () => "");
jest.mock('../../../app/javascript/components/core/text_input.module.scss', () => "");
jest.mock('../../../app/javascript/components/select_multilist.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/components/column_selector.module.scss', () => "");

jest.mock('../../../app/javascript/components/new_table/cells/company.js', () => "Company");
jest.mock('../../../app/javascript/components/new_table/cells/number.js', () => "NumberCell");
jest.mock('../../../app/javascript/components/new_table/cells/donut.js', () => "Donut");
jest.mock('../../../app/javascript/components/new_table/cells/score_change.js', () => "ScoreChange");
jest.mock('../../../app/javascript/components/new_table/cells/identity.js', () => "Identity");

jest.mock('../../../app/javascript/components/select.module.scss', () => "");
jest.mock('../../../app/javascript/components/search-field.module.scss', () => "");
jest.mock('../../../app/javascript/components/core/text_input.module.scss', () => "");
jest.mock('../../../app/javascript/components/select_multilist.module.scss', () => "");
jest.mock('../../../app/javascript/components/menu_dropdown.module.scss', () => "");
jest.mock('../../../app/javascript/components/donut.module.scss', () => "");
jest.mock('../../../app/javascript/lib/ui_common/score_theme.module.scss', () => "");
jest.mock('../../../app/javascript/features/dashboard/components/loading/bar_chart.module.scss', () => "");

jest.mock('../../../app/javascript/components/table/cells/actions.module.scss', () => "");
jest.mock('../../../app/javascript/components/table/simple.module.scss', () => "");
jest.mock('../../../app/javascript/components/table/components/header_row.module.scss', () => "");
jest.mock('../../../app/javascript/components/table/cells/dash.module.scss', () => "");
jest.mock('../../../app/javascript/components/table/cells/blank.module.scss', () => "");
jest.mock('../../../app/javascript/components/table/cells/percent.module.scss', () => "");
jest.mock('../../../app/javascript/components/table/cells/donut.module.scss', () => "");
jest.mock('../../../app/javascript/components/table/cells/number.module.scss', () => "");
jest.mock('../../../app/javascript/components/table/cells/identity.module.scss', () => "");
jest.mock('../../../app/javascript/components/table/cells/score_change.module.scss', () => "");
jest.mock('../../../app/javascript/features/dashboard/components/top_users.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/components//pagination.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/components//paginator.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/index.module.scss', () => "");



jest.mock('../../../app/javascript/features/dashboard/containers/active_users', () => "ActiveUsers");
jest.mock('../../../app/javascript/components/banner.js', () => "Banner");
jest.mock('../../../app/javascript/components/page_header.js', () => "PageHeader");
jest.mock('../../../app/javascript/components/page_title.js', () => "PageTitle");
jest.mock('../../../app/javascript/components/configure_profile_button.js', () => "ConfigureProfileButton");

jest.mock('../../../app/javascript/features/dashboard/containers/configure_accounts', () => "ConfigureAccounts");
jest.mock('../../../app/javascript/features/global_search/containers/index', () => "GlobalSearch");
jest.mock('../../../app/javascript/features/dashboard/containers/red_hot_accounts', () => "RedHotAccounts");
jest.mock('../../../app/javascript/features/dashboard/containers/red_hot_users', () => "RedHotUsers");

jest.mock('../../../app/javascript/features/dashboard/containers/score', () => "Score");
jest.mock('../../../app/javascript/features/dashboard/containers/top_accounts', () => "TopAccounts");
jest.mock('../../../app/javascript/features/dashboard/containers/top_users', () => "TopUsers");


jest.mock('../../../app/javascript/lib/ui_common/score_theme.module.scss', () => "theme");
jest.mock('../../../app/javascript/util/format.js', () =>"score");


jest.mock('../../../app/javascript/lib/stores', () => ({
    injectStores: () => () => 'stores',
  }));
jest.mock('material-icons-react', () => "MaterialIcon");
jest.mock('react-router-dom', () => ({ withRouter: () => 'withRouter' }));
jest.mock('../../../app/javascript/util/format.js', () => ({format: () => "format"}));

import {titleize} from '../../../app/javascript/util/format'
import { spy } from 'mobx';

describe('Dashboard', () => {
  const props = {
    stores:{
        scoresStore: 'scoresStore'
    },
    className:'test',
    scoresStore:{
        currentScoreId:'19'
    },
    topUsers:[
        {
            name:'derect@scoreapp.com',
            type:'',
            score: '0.1'
        }
    ],
    eventPath:'https://',
    events:[
        {
            id:1,
            name:'test event',
            type:'',
        }
    ],
    titleize: titleize
  }
 
  it('configure_accounts', () => {
    const component = renderer.create(
    <ConfigureAccounts  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('top_users', () => {
    const component = renderer.create(
    <TopUsers {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('summray', () => {
    const component = renderer.create(
    <EventBreakdown  
       {...props} 
       eventPath={()=> {}}

    />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('ScopedList', () => {
    const views = [
        {tab:'', title:''}
    ]
    const spy = jest.fn()
    const component = renderer.create(
    <ScopedList {...props} views={views} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('loading/bar_chart', () => {
    const labels = [
        {name:'', value:'', fill:''}
    ]
    const component = renderer.create(
    <BarChart {...props} labels={labels} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('loading/chart_with_tabs', () => {
    const labels = [
        {name:'', value:'', fill:''}
    ]
    const component = renderer.create(
    <ChartWIthTabs {...props} labels={labels} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('scoped_list_view', () => {
    const labels = [
        {name:'', value:'', fill:''}
    ]
    const component = renderer.create(
    <ScopedListView {...props} labels={labels} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
