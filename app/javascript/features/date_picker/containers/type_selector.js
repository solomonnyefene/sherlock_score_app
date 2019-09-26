import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import ReactSelect from 'react-select';
import each from 'lodash/each';
import find from 'lodash/find';
import groupBy from 'lodash/groupBy';

const propTypes = {
  period: MobxTypes.observableObject.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  ).isRequired
};

@observer
class TypeSelectorContainer extends Component {
  static propTypes = propTypes;

  onChange = ({ value }) => {
    const { options, period, onChange } = this.props;
    const { type, date, preset } = find(options, { key: value });

    period.update({ type, date, preset });
    onChange(period);
  };

  render() {
    const { options, period, disabled } = this.props;
    const value = find(options, { value: period.definition.key });

    const lists = [];
    const groupedOptions = groupBy(options, 'definition');

    each(groupedOptions, (opts, name) =>
      lists.push({
        label: name,
        options: opts
      })
    );

    return (
      <ReactSelect
        disabled={disabled}
        options={lists}
        value={value}
        onChange={this.onChange}
      />
    );
  }
}

export default TypeSelectorContainer;
