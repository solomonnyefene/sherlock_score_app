import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { find, } from 'lodash';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import ReactSelect from 'react-select';

const propTypes = {
  period: MobxTypes.observableObject.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
  options: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })).isRequired,
};

@observer
class TypeSelectorContainer extends Component {
  static propTypes = propTypes;

  onChange = ({ value, }) => {
    const { options, period, onChange, } = this.props;
    const { type, date, preset, } = find(options, { key: value, });

    period.update({ type, date, preset, });
    onChange(period);
  };

  render() {
    const { options, period, disabled, } = this.props;
    const value = find(options, { value: period.definition.key, });

    return (
      <ReactSelect
        disabled={disabled}
        options={options}
        value={value}
        onChange={this.onChange}
      />
    );
  }
}

export default TypeSelectorContainer;
