import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import AccessWarning from 'components/access_warning';
import AccountActivation from 'features/activation/containers/index/account_activation';
import Button from 'components/button_with_icon';
import Dialog from 'components/dialog';
import EventsAndWeights from 'features/score/components/events_and_weights';
import GlobalFilter from 'features/score/containers/global_filter';
import Loading from 'components/loading';
import Notice from 'components/core/notice';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Tabs from 'components/tabs';
import MenuDropdown from 'components/menu_dropdown';
import ScorePermissions from 'components/score_permissions';
import UserActivation from 'features/activation/containers/index/user_activation';
import style from './edit.module.scss';
import { withUseRole } from 'lib/hooks/useRole';
import DropdownButton from './../../emails/components/index/button';
import { faThumbsDown } from '@fortawesome/pro-light-svg-icons';
import Icon from 'components/icon';
import { Link } from 'react-router-dom';
import styles from  './edit.module.scss'

const CONFIRM_DELETE_MESSAGE =
  'Are you sure you want to delete this scoring profile?';

const CONFIRM_CLONE_MESSAGE =
  'Are you sure you want to clone this scoring profile?';

@observer
class Edit extends Component {
  static propTypes = {
    account: PropTypes.object,
    error: PropTypes.string,
    hasAcl: PropTypes.bool.isRequired,
    loading: PropTypes.bool,
    name: PropTypes.string,
    onCancel: PropTypes.func,
    onChange: PropTypes.func.isRequired,
    onChangeDefault: PropTypes.func,
    onDelete: PropTypes.func,
    onSave: PropTypes.func.isRequired,
    product: PropTypes.object.isRequired,
    score: MobxTypes.observableObject.isRequired,
  };

  static defaultPropTypes = {
    error: null,
    loading: false,
  };

  state = {
    isOpen: false,
    type: '',
  };

  onChangeName = (name) => {
    const { onChange, score } = this.props;
    score.set({name: name})
    onChange( name, score );
  };

  handleCancel = () => {
    const { loading, onCancel } = this.props;

    return !loading && onCancel();
  };

  handleSave = () => {
    const { onSave, loading, onDelete } = this.props;

    analytics.track(onDelete ? 'Score saved' : 'Score profile created');

    return !loading && onSave();
  };

  handleDelete = () => {
    const { loading, onDelete } = this.props;

    this.setState({ isOpen: false });

    return !loading && onDelete();
  };

  handleClone= () => {
    const {onClone, loading} = this.props;
    
    this.setState({ isOpen: false });
    // return !loading && onClone();
  };


  handleChangeDefault = () => {
    const { score, loading, onChangeDefault } = this.props;

    return !loading && onChangeDefault(score.id);
  };

  getActiveIndex = (scope) => {
    switch (scope) {
      case 'account':
        return 1;
      case 'user':
        return 2;
      default:
        return 0;
    }
  };

  getSaveButton = () => {
    const { checkPermission } = this.props;

    const hasPermissions = checkPermission('score:create');
    const children = (
      <Button
        disabled={!hasPermissions}
        variant="primary"
        key="edit-score-save"
        onClick={hasPermissions && this.handleSave}
      >
        Save profile
      </Button>
    );

    return hasPermissions ? (
      children
    ) : (
      <AccessWarning
        action="create new score profiles"
        position="end"
        children={children}
      />
    );
  };

  getHeaderActions = () => {
    const { onCancel, onDelete } = this.props;

    const actions = [this.getSaveButton()];


    const CustomTooltip = () => {
      
      return (
        <div className={styles.tooltip}>
          <div className={styles.tooltipTitle}>''''</div>
          <div>llll</div>
        </div>
      );
    };
    
const Message = () => {
   return (
    <div className={styles.talkbubble }>
      Your have reached your<br/>
      limit of scoring profiles.<br />
      <Link style={{color:'blue'}}to="/my-account/plans">
        Upgrade &nbsp;
      </Link>
      to unlock more.
    </div>
   )
}

const MoreActionsButton = () => {
  const limit = window.Score.account.scoring_profiles_allowed;
  const profilesCount = window.Score.scores.length;

  const options = [
    {
      id: 'act_1',
      label: <>
            {profilesCount >= limit && <Message />}
            <span style={{opacity: profilesCount >= limit && 0.5}}>
                <Icon 
                icon={Icon.CLONE} 
                onHover={()=>setOpen(true)}
                className={style.icon} /> 
                Clone profile
            </span>
        </>
      ,
      key: 'clone-profile',
      icon: null,
      onPress: profilesCount < limit && (() => this.setState({isOpen: true, type:'CLONE' })),
    },
    {
      id: 'act_2',
      label: 'Delete profile',
      key: 'delete-profile',
      icon: <Icon icon="fa-trash" className={style.icon}/>,
      onPress: () => this.setState({isOpen: true, type:'DELETE' }),
    },
  ];

  return <DropdownButton key="more" label="More" options={options} />;
};

    if (onCancel) {
      actions.unshift(
        <Button
          variant="outline"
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
        <MoreActionsButton />
      );
    }

    return actions;
  };

  renderHeader = () => {
    const { name, score } = this.props;
    const badges = [];

    if (score.default) {
      badges.push({
        className: style.badge,
        text: 'Default',
        tooltipContent:
          'This profile is shown by default when you first log in.',
        tooltipPlace: 'right',
      });
    } else {
      badges.push({
        className: style.button,
        onClick: this.handleChangeDefault,
        text: 'Set as default profile',
        tooltipContent:
          'Set this profile to be shown by default when you log in. Only applies to your account (each teammate will have their own default).',
        tooltipPlace: 'right',
      });
    }

    return (
      <PageHeader
        actions={this.getHeaderActions()}
        className={style.pageHeader}
        title={
          <PageTitle
            badges={badges}
            editable
            onChange={(e)=>this.onChangeName(e)}
            placeholder="New score profile"
            value={name}
          />
        }
      />
    );
  };

  renderTabs = () => {
    const {
      account,
      checkPermission,
      checkScorePermission,
      hasAcl,
      score,
      openActivationTab,
      registerActivationPersist,
    } = this.props;

    const hasPermissions = checkPermission('score:permissions');
    const [hasViewProfile, hasViewEditProfile] = checkScorePermission(score, [
      'view_profile',
      'view_edit_profile',
    ]);
    const showMenu = hasViewEditProfile && hasAcl;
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
          <AccountActivation
            score={score}
            registerSave={registerActivationPersist}
          />
        ),
      },
      {
        key: 'user_activation',
        name: 'User Activation',
        render: () => (
          <UserActivation
            score={score}
            registerSave={registerActivationPersist}
          />
        ),
      },
      showMenu && {
        key: 'permissions',
        name: 'Permissions',
        render: () => <ScorePermissions account={account} score={score} />,
        side: 'right',
      },
      {
        key: 'filter',
        name: 'Filter',
        render: () => <GlobalFilter score={score} />,
        side: 'right',
      },
    ].filter(Boolean);

    return <Tabs tabs={tabs} activeIndex={activeIndex} />;
  };

  render() {
    const {isOpen, type} = this.state;

    const { error, loading } = this.props;

    if (loading) {
      return (
        <div className={style.loadingContainer}>
          <Loading />
        </div>
      );
    }

    return (
      <>
        {this.renderHeader()}
        <div className={style.container}>
          {error && <Notice type="error" message={error} />}
          <div className={style.sliders}>{this.renderTabs()}</div>
        </div>
        <Dialog
          title="Confirm"
          message={type === 'DELETE'? CONFIRM_DELETE_MESSAGE: CONFIRM_CLONE_MESSAGE}
          opened={isOpen }
          onConfirm={() => type === 'DELETE'? this.handleDelete() :  this.handleClone()}
          onClose={() => this.setState({ isOpen: false })}
        />
      </>
    );
  }
}

export default withUseRole(Edit);
