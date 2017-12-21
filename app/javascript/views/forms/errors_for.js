import React from 'react';
import createReactClass from 'create-react-class'
import Mixins from 'util/react_mixins';
import { titleize, oxfordify } from 'util/format';
import InputError from 'components/core/input_error';

const ErrorsFor = createReactClass({
  mixins: [Mixins.BackboneListener],

  _backboneListeners: {
    model: {
      'errors:reset': '_resetErrors'
    }
  },

  componentDidMount () {
    this._addListener(this.props);
  },

  componentWillReceiveProps ({ model, field }) {
    if (model !== this.props.model || field !== this.props.field) {
      this._removeListener(this.props);
      this._addListener({ model, field });
    }
  },

  _addListener ({ model, field }) {
    if (model && field) {
      this.listenTo(model, `errors:${field}`, this._errorsForField);
    }
  },

  _removeListener ({ model, field }) {
    if (model && field) {
      this.stopListening(model, `errors:${field}`);
    }
  },

  getInitialState: function () {
    return {
      errors: []
    };
  },

  _resetErrors: function () {
    this.setState({
      errors: []
    });
  },

  _errorsForField: function (errors) {
    this.setState({
      errors: errors
    });

    if (this.props.scroll) {
      Core.InputError.scrollToFirst();
    }
  },

  _getMessage: function () {
    if (this.props.sentencify) {
      return Format.titleize(Format.oxfordify(this.state.errors) + '.');
    } else {
      return this.state.errors.join(' ');
    }
  },

  render: function () {
    if (this.state.errors.length > 0) {
      return (
        <Core.InputError>
          {this._getMessage()}
        </Core.InputError>
      );
    } else {
      return <div />;
    }
  }
});

export default ErrorsFor;
