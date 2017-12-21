import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Select from 'components/core/select';

class ConditionSeparator extends Component {
  static propTypes = {
    options: PropTypes.array.isRequired,
    label: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
    toggleable: PropTypes.bool
  };

  _renderSelect () {
    const { options, label, onChange } = this.props;

    return <Select options={options} value={label} onChange={onChange} />;
  }

  render () {
    const { toggleable } = this.props;

    return (
      <div className="condition-separator">
        {toggleable ? this._renderSelect() : this.props.label}
      </div>
    );
  }
}

export default ConditionSeparator;
