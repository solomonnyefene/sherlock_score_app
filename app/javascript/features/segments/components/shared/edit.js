import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop } from 'lodash';
import EmptyState from 'components/empty_state';
import EditableText from 'components/editable_text';
import Button from 'components/core/new_button';
import ScopeToggle from 'features/segments/containers/new/scope_toggle';
import Conditions from 'features/segments/containers/new/conditions';
import Notice from 'components/core/notice';
import SegmentTitle from 'components/segment_title';
import Preview from 'features/segments/containers/shared/preview';

import styles from 'features/segments/components/shared/edit.scss';

const EXCEEDED_LIMIT_HEADLINE = 'You have met or exceeded your allowance of custom segments';
const EXCEEDED_LIMIT_DESCRIPTION = 'To create more custom segments, upgrade your account, or delete existing custom segments.';

@observer
class Edit extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired,
    atLimit: PropTypes.bool,
    isValid: PropTypes.bool,
    onChangeName: PropTypes.func,
    onChangeScope: PropTypes.func,
    onSave: PropTypes.func,
    onCancel: PropTypes.func,
    scope: PropTypes.string.isRequired,
    segment: MobxTypes.observableObject.isRequired,
    error: PropTypes.string,
  };

  static defaultProps = {
    atLimit: false,
    isValid: false,
    onChangeName: noop,
    onChangeScope: noop,
    onSave: noop,
  };

  handleSave () {
    analytics.track('Segment saved');
    this.props.onSave();
  }

  _renderCancel () {
    return (
      <Button
        key='cancel'
        onClick={this.props.onCancel}
        theme="secondary"
      >
        Cancel
      </Button>
    );
  }

  _renderSave () {
    return (
      <Button
        key='save'
        disabled={!this.props.isValid}
        onClick={this.handleSave}
      >
        Save Segment
      </Button>
    );
  }

  _renderError () {
    const { error, isValid } = this.props;

    return isValid ? null : <Notice type="error" message={error} />;
  }

  render () {
    const {
      name,
      segment,
      atLimit,
      onChangeName,
      scope,
    } = this.props;

    if (atLimit) {
      return (
        <EmptyState
          headline={EXCEEDED_LIMIT_HEADLINE}
          description={EXCEEDED_LIMIT_DESCRIPTION}
        />
      );
    }

    return (
      <React.Fragment>
        <SegmentTitle
          title={
            <EditableText onChange={onChangeName} text={name} />
          }
          actions={[
            this._renderCancel(),
            this._renderSave(),
          ]}
        />
        { this._renderError() }
        <div className={styles.conditions}>
          <Conditions segment={segment} />
        </div>
        <div className={styles.preview}>
          <h1 className={styles.tableHeader}>Preview</h1>
          <Preview
            key={JSON.stringify(segment.filter.toObject)}
            segment={segment}
            filter={segment.filter}
          />
        </div>
      </React.Fragment>
    )
  }
}

export default Edit;
