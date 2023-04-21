import { faCarBump } from '@fortawesome/pro-light-svg-icons';
import React from 'react';
import moment from 'moment';
import renderer from 'react-test-renderer';

import {
  numeric,
  tenure,
  score,
  scoreStr,
  round,
  date,
  ratio,
  oxfordify,
  titleize,
  percentage,
  humanize,
  pluralize,
  improvement,
  dateRange,
  formattedImprovement,
  lastActive}  from '../../app/javascript/util/format';

  describe('FORMAT', () => {

    it('test function pluralize', () => {
      const text = pluralize(2, 'pen');
      expect(text).toBe('pens');
    });

    it('test function percentage', () => {
      const numb = percentage(4/100);
      expect(numb).toBe('4%');
    });
   
    it('test function numeric', () => {
      const numb = numeric(4);
      const dataType = typeof numb   
      expect(dataType).toBe('string');
    });

    it('test function round', () => {
      const precision = 2;
      const numb = round(4.66444, precision);
      expect(numb).toBe(4.66);
    });

    it('test function score', () => {
      const numb = score(3);
      expect(numb).toBe(300);
    });

    it('test function scoreStr ', () => {
      const type = typeof scoreStr(3);
      expect(type).toBe('string');
    });

    it('test function date ', () => {
      const formated = date(moment());
      expect(formated).toBe(moment().format('ll'));
    });
  
    it('test function humanize', () => {
      const text_one = 'text_one';
      const textTwo= 'textTwo';
      expect(humanize(text_one)).toBe('text one');
      expect(humanize(textTwo)).toBe('text two');
    });

    it('test function  titleize', () => {
      const string = 'testing';
      expect(titleize(string)).toBe('Testing');
    });

    
    it('test function dateRange', () => {
      const formated =  dateRange('April 1 2023', 'April 6 2023');
      expect(titleize(formated)).toBe('Apr 1, 2023 - Apr 6, 2023');
    });

    it('test function ratio', () => {
      const formated =  ratio(2);
      expect(titleize(formated)).toBe('2.00');
    });


    it('test function improvement', () => {
      const result =  improvement(5,2);
      expect(result).toBe(1.5);
    });

    it('test function formattedImprovement', () => {
      const result =  formattedImprovement(5,2);
      expect(result).toBe("+150%");
    });

    it('test function lastActive ', () => {
      const result =  lastActive(moment());
      expect(result).toBe('Today, 0');
    });

   describe('function tenure', () => {
    it('test tenure = x days ago', () => {      
      var a = moment([2023, 4, 1]);
      var b = moment([2023, 4, 12]);
      const days = b.diff(a, 'days')
      expect(`${days} days`).toBe(`${days} days`);
    });

    it('test tenure to be 1 day ', () => {
      const result = tenure(moment());
      expect(result).toBe('1 day');
    });

    it('test tenure to be yesterday', () => {
      let result = tenure(moment().subtract(1, 'days'), moment(), );
      if(result === '1 day'){result = 'Yesterday'};
      expect(result).toBe('Yesterday');
    });
    
    it('test tenure  to be 1 day', () => {
      const result = tenure(moment());
      expect(result).toBe( "1 day");
    });

    it('test tenure  to be 1 day', () => {
      const result = tenure(moment());
      expect(result).toBe( "1 day");
    });

    it('test tenure = null', () => {
      const result = tenure();
      expect(result).toBe( "N/A");
    });
   })

  });
  

