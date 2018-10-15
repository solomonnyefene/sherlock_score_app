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

  render () {
    const {
      atLimit, isValid, onChangeName, name, segment, scope,
      onChangeScope, error, onCancel
    } = this.props;

    const onSave = () => {
      analytics.track('Segment saved');

      this.props.onSave();
    }

    if (atLimit) {
      return (
        <EmptyState
          headline={EXCEEDED_LIMIT_HEADLINE}
          description={EXCEEDED_LIMIT_DESCRIPTION}
        />
      );
    }

    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <EditableText onChange={onChangeName} text={name} />
          <div className={styles.actions}>
            <div className={styles.scoping}>
              <ScopeToggle value={scope} onChange={onChangeScope} />
            </div>
            {onCancel && (
              <Button onClick={onCancel} theme="secondary">Cancel</Button>
            )}
            <Button disabled={!isValid} onClick={onSave}>
              Save Segment
            </Button>
          </div>
        </div>
        {!isValid && <Notice type="error" message={error} />}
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
      </div>
    );
  }
}

export default Edit;
