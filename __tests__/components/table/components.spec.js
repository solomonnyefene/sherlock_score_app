import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent } from '@testing-library/react';

// This test is for all components in the components/table/components directory.

import DragDropContainer from '../../../app/javascript/components/table/components/drag_drop_container';
import HeaderRow from '../../../app/javascript/components/table/components/header_row';
import Row from '../../../app/javascript/components/table/components/row';
import Simple from '../../../app/javascript/components/table/simple';


jest.mock('material-icons-react', () => "MaterialIcon");
jest.mock('../../../app//javascript/components/table/components//header_row.module.scss', () => '')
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
jest.mock('../../../app//javascript/components/table/simple.module.scss', () => '')

const props = {
  rowData:[''],
  cellData:{
    actions:[
      {id:1, name:'', value:3, onChange: jest.fn()},
      {id:1, name:'', value:4, onChange: jest.fn()}
    ]
  },
  items:[
    {id:1, name:'', key:3,},
    {id:1, name:'', key:4}
  ],
  columns:[
    {id:1, name:'', key:3,},
    {id:1, name:'', key:4}
  ]
  
}
 
  it('DragDropContainer', () => {
    const component = renderer.create(<DragDropContainer 
         {...props}  
         onDragEnd={jest.fn()}
         onDragUpdate={jest.fn({destination:''})}
    />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('HeaderRow', () => {
    const component = renderer.create(<HeaderRow
         {...props}  
    />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('Row', () => {
    const component = renderer.create(<Row
         {...props}  
    />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('Simple', () => {
    const component = renderer.create(<Simple
         {...props}  
    />).toJSON();
    expect(component).toMatchSnapshot();
  });
