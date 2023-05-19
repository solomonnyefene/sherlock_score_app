import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import { waitForElement } from '@testing-library/react';
import ReactDOM from 'react-dom'

import AccountsTable from '../../../app/javascript/features/global_search/components/accounts_table.js'
import EventsTable from '../../../app/javascript/features/global_search/components/events_table'
import UsersTable from '../../../app/javascript/features/global_search/components/users_table'
import NotFound from '../../../app/javascript/features/global_search/components/not_found'
import Results from '../../../app/javascript/features/global_search/components/results'


jest.mock('material-icons-react', () => "MaterialIcon");
jest.mock('../../../public/emoji_one.png', () => "");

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


jest.mock('../../../app/javascript/components/new_table/components/column_selector.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/components/pagination.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/components/paginator.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/index.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/actions.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/blank.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/identity.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/dash.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/donut.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/expandable_link.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/icon_text.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/percent.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/score_change.module.scss', () => "");

jest.mock('../../../app/javascript/components/new_table/cells/rate_compare/rate_compare.module.scss', () => "");
jest.mock('../../../app/javascript/components/new_table/cells/rate_compare/tooltip.module.scss', () => "");

 
jest.mock('react-router-dom', () => ({Link: () => () => 'Link'}));
 

describe('GlobalSearch', () => {

  const props = {
    title:'',
    message:'',  
    store:{scores:{}},
    columns:[{
        id:1,
        name:'email',
        render: ()=>{}
    }],
    results:[{id: ''}],
    scoresStore:{},
    currentScoreId:1,
    results:{
        users:[{id:''}],
        accounts:[{id:''}],
        events:[{id:''}]
    }
  }


  it('Accounts table', () => {
    const component = renderer.create(<AccountsTable {...props}  opened={false} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('Events table', () => {
    const component = renderer.create(<EventsTable {...props}  opened={false} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('Users table', () => {
    const component = renderer.create(<UsersTable 
         {...props} 
          />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('Not found', () => {
    const component = renderer.create(<NotFound 
         {...props} 
          />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('Results', () => {
   
    const component = renderer.create(<Results
         {...props} 
          />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
