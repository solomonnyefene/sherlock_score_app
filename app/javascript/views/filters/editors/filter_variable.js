import React, { Component } from 'react';

class FilterVariable extends Component {
  render () {
    return (
      <span className='filter-condition--title'>
        {this.props.children}&nbsp;
      </span>
    );
  }
}

export default FilterVariable;
