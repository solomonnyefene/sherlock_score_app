import React from 'react';
import createReactClass from 'create-react-class'
import $ from 'jquery';
import { debounce } from 'underscore';

const CLASS_NAME = 'form--error';

const InputError = createReactClass({
  statics: {
    scrollToFirst: debounce(function () {
      const $element = $('.' + CLASS_NAME).first();

      $('html, body').animate({
        scrollTop: $element.length && $element.offset().top - 16
      }, 500);
    }, 1)
  },

  // keeping the styles in this component allows us to inject this into legacy
  _styles: function () {
    return {
      color: '#e64949',
      fontSize: '13.3px'
    };
  },

  render: function () {
    return (
      <p className={CLASS_NAME} style={this._styles()}>
        {this.props.children}
      </p>
    );
  }
});

export default InputError;
