import _ from 'underscore';
import { createClass } from 'util/classify';

// This provides a completely independent validation context that can be used
// to define errors on a given object. Defining the errors and triggering the
// error events on the object are handled separately, allowing you to validate
// an object without firing any events.
// Note: the model passed into the constructor does not have to have any
// direct relationship with the fields that the errors are being added to. It
// only serves as the source of the error events that are triggered.
const ValidationContext = createClass({
  constructor(model) {
    this._model = model;
    this._errors = [];
  },

  addError(field, message) {
    this._errors.push({
      field: field,
      message: message
    });
  },

  execute() {
    const errors = {};

    this._model.trigger('errors:reset');

    _.each(this._errors, function(error) {
      if (!errors[error.field]) {
        errors[error.field] = [];
      }

      errors[error.field].push(error.message);
    });

    _.each(
      errors,
      function(messages, field) {
        this._model.trigger('errors:' + field, messages);
      },
      this
    );

    return errors;
  },

  isValid() {
    return !this.hasErrors();
  },

  hasErrors() {
    return this._errors.length > 0;
  }
});

export default ValidationContext;
