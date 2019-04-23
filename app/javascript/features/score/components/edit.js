import React, { Fragment, Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import cx from 'classnames';

import Tabs from 'components/tabs';
import Notice from 'components/core/notice';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import EventsAndWeights from 'features/score/components/events_and_weights';
import Lookback from 'features/score/containers/lookback';
import GlobalFilter from 'features/score/containers/global_filter';
import Loading from 'components/loading';

import style from './edit.scss';

@observer
class Edit extends Component {
  static propTypes = {
    name: PropTypes.string,
    onChange: PropTypes.func.isRequired,
    onSave: PropTypes.func.isRequired,
    onCancel: PropTypes.func,
    onDelete: PropTypes.func,
    loading: PropTypes.bool,
    score: MobxTypes.observableObject.isRequired,
    error: PropTypes.string,
    product: PropTypes.object.isRequired,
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
    const { onSave, loading, onDelete } = this.props;
    e.preventDefault();

    if (!onDelete) { // new score profile
      analytics.track('Score profile created');
    } else {
      analytics.track('Score saved');
    }

    if (!loading) {
      onSave();
    }
  };

  _handleDelete = e => {
    const { onDelete, loading } = this.props;
    e.preventDefault();

    if (!loading) {
      onDelete();
    }
  };

  renderHeader = () => {
    const {
      name,
    } = this.props;

    return (
      <PageHeader
        box
        className={style.pageHeader}
        title={
          <PageTitle
            editable
            value={name}
            placeholder="New score profile"
          />
        }
        // actions={this.getHeaderActions()}
      />
    );
  };

  _renderButton (text, handler, styles) {
    const { loading, onCancel } = this.props;
    const classes = loading ?
      cx(StyleSheet.button, styles, style.disabled) :
      cx(StyleSheet.button, styles);

    return <a href="#" onClick={handler} className={classes}>{text}</a>;
  }

  render () {
    const { name, error, loading, product, score, onCancel, onDelete } = this.props;
    const tabs = [
      {
        key: 'config',
        name: 'Configure score',
        render: () => <EventsAndWeights score={score} />
      },
      {
        key: 'filter',
        name: 'Filter users',
        render: () => <GlobalFilter score={score} />
      },
    ];

    if (loading) {
      return <div className={style.loadingContainer}><Loading /></div>;
    }

    return (
      <Fragment>
        { this.renderHeader() }
        {/* <div className={style.header}>
          <EditableText text={name} onChange={this._onChangeName} />
          <div className={style.buttonContainer}>
            {onDelete && this._renderButton('Delete', this._handleDelete, style.delete)}
            {onCancel && this._renderButton('Cancel', this._handleCancel, [style.button, style.cancel])}
            {this._renderButton('Save Score', this._handleSave, [style.button, style.save])}
          </div>
        </div> */}
        <div className={style.container}>
          {error && <Notice type="error" message={error} />}
          <div className={style.sliders}>
            <Tabs tabs={tabs} />
            <Lookback
              score={score}
              tooltip="This defines how many days of event activity will be included in your scores."
            />
          </div>
        </div>
      </Fragment>
    );
  }
}

export default Edit;
