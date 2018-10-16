import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import LastActiveEditor from 'features/filters/components/edit/last_active_editor';

@observer
class LastActiveEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
  };

  static defaultProps = {

  };

  render () {
    const { filter } = this.props;

    return <LastActiveEditor dateRange={filter.dateRange} />;
  }
}

export default LastActiveEditorContainer;
