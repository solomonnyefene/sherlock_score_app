import React, { Component } from 'react';
import { Link } from 'react-router-dom';

import { titleize } from 'util/format';
import { eventPath } from 'features/segments/routes/helpers';

class Event extends Component {
  static defaultProps = {
    onClick: () => {}
  };

  render() {
    const { value, onClick } = this.props;
    const { id, name } = value;

    return (
      <Link to={eventPath({ id })} onClick={onClick}>
        {titleize(name)}
      </Link>
    );
  }
}

export default Event;
