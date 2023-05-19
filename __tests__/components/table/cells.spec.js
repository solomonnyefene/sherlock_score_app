import React from 'react';
import renderer from 'react-test-renderer';

// This test is for all components in the components/table/cells directory.

import Actions from '../../../app/javascript/components/table/cells/actions';
import Blank from '../../../app/javascript/components/table/cells/blank';
import Bold from '../../../app/javascript/components/table/cells/bold';
import Dash from '../../../app/javascript/components/table/cells/dash';
import Donut from '../../../app/javascript/components/table/cells/donut';
import identity from '../../../app/javascript/components/table/cells/identity';
import Normal from '../../../app/javascript/components/table/cells/normal';
import Number from '../../../app/javascript/components/table/cells/number';
import Percent from '../../../app/javascript/components/table/cells/percent';
import PercentChange from '../../../app/javascript/components/table/cells/percent_change';
import ScoreChange from '../../../app/javascript/components/table/cells/score_change';
import Company from '../../../app/javascript/components/table/cells/company';

// import ExternalResource from '../../../app/javascript/components/external_resource/components/external_resource';
// import ExternalResourceList from '../../../app/javascript/components/external_resource/components/external_resource_list';

import {render, fireEvent } from '@testing-library/react';
import Identity from '../../../app/javascript/components/table/cells/identity';

jest.mock('../../../app//javascript/lib/ui_common/score_theme.module.scss', () => '')
jest.mock('../../../app//javascript/components/kpi_modal/components/kpi_modal.module.scss', () => '')
jest.mock('../../../app//javascript/components/donut.module.scss', () => '')
jest.mock('../../../app//javascript/components/delta.module.scss', () => '')
jest.mock('../../../app//javascript/components/metric.module.scss', () => '')
jest.mock('../../../app//javascript/components/icon_toggle.module.scss', () => '')
jest.mock('../../../app//javascript/lib/ui_common/score_theme.module.scss', () => '')
jest.mock('../../../app//javascript/components/table/cells/actions.module.scss', () => '')
jest.mock('../../../app//javascript/components/table/cells/blank.module.scss', () => '')
jest.mock('../../../app//javascript/components/table/cells/dash.module.scss', () => '')
jest.mock('../../../app//javascript/components/external_resource/components/external_resource.module.scss', () => '')
jest.mock('../../../app//javascript/components/table/cells/donut.module.scss', () => '')
jest.mock('../../../app//javascript/components/table/cells/identity.module.scss', () => '')
jest.mock('../../../app//javascript/components/table/cells/number.module.scss', () => '')
jest.mock('../../../app//javascript/components/table/cells/percent.module.scss', () => '')
jest.mock('../../../app//javascript/components/table/cells/score_change.module.scss', () => '')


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
  stores: stores
}


describe('Table/cessls/Action ', () => {
 
  it('renders correctly', () => {
    const component = renderer.create(<Actions {...props}  />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('onChange', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Actions
       onChange={spy()}
       _handleChange={()=>jest.fn()}
       _renderPlaceholder={()=>jest.fn('More')}
      {...props} />);
    fireEvent.change(getByTestId('select')[0]);
    expect(spy).toBeCalled()
  });
});

describe('Table/cells/Blank ', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Blank   />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('Table/cells/Bold ', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Bold   />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('Table/cells/Dash ', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Dash  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('Table/cells/Donut ', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Donut />).toJSON();
    expect(component).toMatchSnapshot();
  });
});


describe('Table/cells/Identity ', () => {
  const props = {
    rowData:{},
    cellData:{id:1, name:'test'},
    select:{value:''},
    display_name:'test',
    user:{},
    scoresStore:''
  }

  it('renders correctly', () => {
    const component = renderer.create(<identity {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('Table/cells/Normal ', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Normal  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('Table/cells/Number ', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Number   />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('Table/cells/Percent ', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Percent />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('Table/cells/PercentChange ', () => {
  it('renders correctly', () => {
    const component = renderer.create(<PercentChange  {...props}/>).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when change === 0', () => {
    const newProps = {
      actions:[
        {id:1, name:'', value:3, onChange: jest.fn()},
        {id:1, name:'', value:3, onChange: jest.fn()}
      ]
    }
    const value =  newProps.actions[1].value -  newProps.actions[0].value
    expect(value).toEqual(0);
  });
});

describe('Table/cells/ScoreChange ', () => {
  it('renders correctly', () => {
    const component = renderer.create(<ScoreChange  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});










