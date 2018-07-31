import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import cx from 'classnames';
import { Link } from 'react-router-dom';
import EditableText from 'components/editable_text';
import Tabs from 'components/tabs';
import Notice from 'components/core/notice';
import EventsAndWeights from 'features/score/components/events_and_weights';

import style from './edit.scss';

@observer
class Edit extends Component {
  static propTypes = {
    name: PropTypes.string,
    onChange: PropTypes.func.isRequired,
    onSave: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired,
    loading: PropTypes.bool,
    score: MobxTypes.observableObject.isRequired,
    error: PropTypes.string,
  };

  static defaultPropTypes = {
    loading: false,
    error: '',
  };

  _onChangeName = name => {
    const { onChange } = this.props;

    onChange({ name });
  };

  _handleCancel = e => {
    const { onCancel, loading } = this.props;
    e.preventDefault();

    if (!loading) {
      onCancel();
    }
  };

  _handleSave = e => {
    const { onSave, loading } = this.props;
    e.preventDefault();

    if (!loading) {
      onSave();
    }
  };

  _renderButton (text, handler, styles) {
    const { loading } = this.props;
    const classes = loading ?
      cx(StyleSheet.button, styles, style.disabled) :
      cx(StyleSheet.button, styles);

    return <a href="#" onClick={handler} className={classes}>{text}</a>;
  }

  render () {
    const { name, onChange, onSave, onCancel, score, error, loading } = this.props;
    const tabs = [
      {
        key: 'config',
        name: 'Configure score',
        render: () => <EventsAndWeights />
      },
      {
        key: 'filter',
        name: 'Filter users',
        render: () => <div></div>
      },
    ];

    return (
      <div className={style.container}>
        {error && <Notice type="error" message={error} />}
        <div className={style.header}>
          <EditableText text={name} onChange={this._onChangeName} />
          <div className={style.buttonContainer}>
            {this._renderButton('Cancel', this._handleCancel, style.cancel)}
            {this._renderButton('Update Score', this._handleSave, style.save)}
            {loading && <p>Loading...</p>}
          </div>
        </div>
        <div className={style.sliders}>
          <Tabs tabs={tabs} />
        </div>
      </div>
    );
  }
}

export default Edit;
