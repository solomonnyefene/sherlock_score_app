import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import SignedUpAtEditor from 'features/filters/components/edit/signed_up_at_editor';
import { Editor } from 'draft-js';

@observer
class SignedUpAtEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired
  };

  static defaultProps = {};

  render() {
    const { filter } = this.props;
    return <SignedUpAtEditor dateRange={filter.dateRange} />;

  }
}

export default SignedUpAtEditorContainer;
