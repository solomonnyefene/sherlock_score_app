import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent } from '@testing-library/react';

// This test is for all components in the javascript/lib directory.

import Compose from '../../app/javascript/lib/compose';
import DaysAgo from '../../app/javascript/lib/daysAgo';
 
 describe('Files in root', () => {
    const props = {
       funcs:[{id:1, func: ()=> {}}, {id:1, func: ()=> {}}]
    }
    
    it('Compose', () => {
        const component = renderer.create(<Compose
             {...props}  
        />).toJSON();
        expect(component).toMatchSnapshot();
    });
    it('DaysAgo', () => {
        const component = renderer.create(<DaysAgo
             {...props}  
        />).toJSON();
        expect(component).toMatchSnapshot();
    });
})
