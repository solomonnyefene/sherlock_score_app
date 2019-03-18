import React from 'react';
import { withRouter } from 'react-router-dom';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

@withRouter
@observer
class Alerts extends React.Component {

  render() {
    return (
      <div>alerts</div>
    );
  }
}

export default Alerts;