import React, { Fragment, Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import Tabs from 'components/tabs';
import Notice from 'components/core/notice';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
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

  handleCancel = () => {
    const {
      loading,
      onCancel,
    } = this.props;

    return !loading && onCancel();
  };

  handleSave = () => {
    const {
      onSave,
      loading,
      onDelete,
    } = this.props;

    analytics.track(onDelete ? 'Score saved' : 'Score profile created');

    return !loading && onSave();
  };

  handleDelete = () => {
    const {
      loading,
      onDelete,
    } = this.props;

    return !loading && onDelete();
  };

  getHeaderActions = () => {
    const {
      onCancel,
      onDelete,
    } = this.props;

    const actions = [(
      <Button
        varienty="primary"
        key="edit-score-save"
        onClick={this.handleSave}
      >
        Save profile
      </Button>
    )];

    if (onCancel) {
      actions.unshift(
        <Button
          varienty="outline"
          key="edit-score-cancel"
          onClick={this.handleEditClick}
          className={style.cancelButton}
        >
          Cancel
        </Button>
      );
    }

    if (onDelete) {
      actions.unshift(
        <Button
          varienty="danger"
          key="edit-score-delete"
          onClick={this.handleDelete}
          className={style.deleteButton}
        >
          Delete
        </Button>
      );
    }

    return actions;
  };

  renderHeader = () => {
    const {
      name,
    } = this.props;

    return (
      <PageHeader
        box
        className={style.pageHeader}
        actions={this.getHeaderActions()}
        title={
          <PageTitle
            editable
            value={name}
            placeholder="New score profile"
          />
        }
      />
    );
  };

  renderTabs = () => {
    const {
      score,
    } = this.props;

    const tabs = [
      {
        key: 'config',
        name: 'Score',
        render: () => <EventsAndWeights score={score} />
      },
      {
        key: 'filter',
        name: 'Filter users',
        render: () => <GlobalFilter score={score} />
      },
    ];

    return <Tabs tabs={tabs} />;
  };

  render () {
    const {
      score,
      error,
      loading,
    } = this.props;
    

    if (loading) {
      return (
        <div className={style.loadingContainer}>
          <Loading />
        </div>
      );
    }

    return (
      <Fragment>
        { this.renderHeader() }
        <div className={style.container}>
          {error && <Notice type="error" message={error} />}
          <div className={style.sliders}>
            { this.renderTabs() }
            <Lookback
              score={score}
              tooltip="This defines how many days of event activity will be included in your scores."
            />
          </div>
        </div>
      </Fragment>
    );
  };
}

export default Edit;
