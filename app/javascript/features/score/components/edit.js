import React, { Fragment, Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import Tabs from 'components/tabs';
import Notice from 'components/core/notice';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import UserActivation from 'features/activation/containers/index/user_activation';
import AccountActivation from 'features/activation/containers/index/account_activation';
import EventsAndWeights from 'features/score/components/events_and_weights';
import GlobalFilter from 'features/score/containers/global_filter';
import Loading from 'components/loading';
import Dialog from 'components/dialog';

import style from './edit.module.scss';

const CONFIRMATION_MESSAGE = 'Are you sure you want to delete this scoring profile?';

@observer
class Edit extends Component {
  static propTypes = {
    name: PropTypes.string,
    onChange: PropTypes.func.isRequired,
    onSave: PropTypes.func.isRequired,
    onCancel: PropTypes.func,
    onDelete: PropTypes.func,
    onChangeDefault: PropTypes.func,
    loading: PropTypes.bool,
    score: MobxTypes.observableObject.isRequired,
    error: PropTypes.string,
    product: PropTypes.object.isRequired,
  };

  static defaultPropTypes = {
    loading: false,
    error: '',
  };

  state = {
    openDeleteConfirmation: false,
  };

  onChangeName = name => {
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

    this.setState({ openDeleteConfirmation: false })

    return !loading && onDelete();
  };

  handleChangeDefault = () => {
    const {
      score,
      loading,
      onChangeDefault,
    } = this.props;

    return !loading && onChangeDefault(score.id);
  };

  getActiveIndex = scope => {
    switch (scope) {
      case 'account':
        return 1;
      case 'user':
        return 2;
      default:
        return 0;
    }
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
          onClick={this.handleCancel}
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
          onClick={() => this.setState({ openDeleteConfirmation: true })}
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
      score,
    } = this.props;

    const badges = [];

    if (score.default) {
      badges.push({
        text: 'Default',
        className: style.badge,
        tooltipPlace: 'right',
        tooltipContent: 'This profile is shown by default when you first log in.',
      });
    } else {
      badges.push({
        text: 'Set as default profile', 
        className: style.button,
        onClick: this.handleChangeDefault,
        tooltipPlace: 'right',
        tooltipContent: 'Set this profile to be shown by default when you log in. Only applies to your account (each teammate will have their own default).',
      });
    }

    return (
      <PageHeader
        box
        className={style.pageHeader}
        actions={this.getHeaderActions()}
        title={
          <PageTitle
            editable
            value={name}
            badges={badges}
            placeholder="New score profile"
            onChange={this.onChangeName}
          />
        }
      />
    );
  };

  renderTabs = () => {
    const {
      score,
      openActivationTab,
      registerActivationPersist,
    } = this.props;

    const activeIndex = this.getActiveIndex(openActivationTab);

    const tabs = [
      {
        key: 'config',
        name: 'Score',
        render: () => <EventsAndWeights score={score} />,
      },
      {
        key: 'account_activation',
        name: 'Account Activation',
        render: () => (
          <AccountActivation score={score} registerSave={registerActivationPersist} />
        ),
      },
      {
        key: 'user_activation',
        name: 'User Activation',
        render: () => (
          <UserActivation score={score} registerSave={registerActivationPersist} />
        ),
      },
      {
        key: 'filter',
        side: 'right',
        name: 'Filter',
        render: () => <GlobalFilter score={score} />,
      },
    ];

    return <Tabs tabs={tabs} activeIndex={activeIndex} />;
  };

  render () {
    const {
      openDeleteConfirmation,
    } = this.state;

    const {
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
          </div>
        </div>
        <Dialog
          title="Confirm"
          message={CONFIRMATION_MESSAGE}
          opened={openDeleteConfirmation}
          onConfirm={() => this.handleDelete()}
          onClose={() => this.setState({ openDeleteConfirmation: false })}
        />
      </Fragment>
    );
  };
}

export default Edit;
