import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop } from 'lodash';
import EmptyState from 'components/empty_state';
import EditableText from 'components/editable_text';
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
    simplified: PropTypes.bool,
    onChangeName: PropTypes.func,
    onChangeScope: PropTypes.func,
    onSave: PropTypes.func,
    onCancel: PropTypes.func,
    scope: PropTypes.string.isRequired,
    titleComponent: PropTypes.element,
    segment: MobxTypes.observableObject.isRequired,
    error: PropTypes.string,
    editable: PropTypes.bool,
    nameSegment: PropTypes.string,
  };

  static defaultProps = {
    atLimit: false,
    isValid: false,
    simplified: false,
    onChangeName: noop,
    onChangeScope: noop,
    onSave: noop,
    editable: true,
  };

  state = {
    filterUpdated: false,
  };

  handleSave () {
    if (!this.props.isValid) {
      return;
    }

    this.props.onSave();
    analytics.track('Segment saved');
  }

  handleUpdate () {
    if (this.state.filterUpdated || this.props.nameSegment) {
      this.handleSave();
    }
  }

  handleFilterChange () {
    this.setState({
      filterUpdated: true,
    });
  }

  _renderCancel () {
    return (
      <div
        key='cancel'
        onClick={this.props.onCancel}
        className={`${styles.button}`}
      >
        Cancel
      </div>
    );
  }

  _renderSave () {
    return (
      <div
        key='save'
        onClick={this.handleSave.bind(this)}
        className={`${styles.button} ${styles.action}`}
      >
        Create Segment
      </div>
    );
  }

  _renderError () {
    const { error, isValid } = this.props;

    return isValid ? null : <Notice type="error" message={error} />;
  }

  _renderTitle () {
    const {
      name,
      onChangeName,
      titleComponent,
      editable,
    } = this.props;

    const defaultTitleComponent =
      <SegmentTitle
        title={
          <EditableText
            onChange={onChangeName}
            text={name}
            disabled={!editable}
          />
        }
        actions={[
          this._renderCancel(),
          this._renderSave(),
        ]}
      />
    ;

    return titleComponent || defaultTitleComponent;
  }

  _renderPersist () {
    const {
      filterUpdated,
    } = this.state;

    const {
      simplified,
      editable,
      nameSegment,
    } = this.props;

    return editable && simplified
    ? (
      <div className={styles.persistContainer}>
        <div
          onClick={this.handleUpdate.bind(this)}
          className={`${styles.persistButton} ${(filterUpdated || nameSegment) && styles.active}`}
        >
          Save Segment
        </div>
      </div>
    )
    : null;
  }

  _renderPreview () {
    const {
      filterUpdated,
    } = this.state;

    const {
      segment,
      simplified,
      editable,
    } = this.props;

    return (!editable || (simplified && !filterUpdated))
    ? null
    : (
      <div className={styles.preview}>
        <h1 className={styles.tableHeader}>Preview</h1>
        <Preview
          key={JSON.stringify(segment.filter.toObject)}
          segment={segment}
          filter={segment.filter}
        />
      </div>
    );
  }

  render () {
    const {
      segment,
      atLimit,
      editable,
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
        { this._renderTitle() }
        { this._renderError() }
        <div className={styles.conditions}>
          <Conditions
            segment={segment}
            onUpdate={this.handleFilterChange.bind(this)}
            editable={editable}
          />
        </div>
        { this._renderPersist() }
        { this._renderPreview() }
      </React.Fragment>
    )
  }
}

export default Edit;
