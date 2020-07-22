import PropTypes from 'prop-types';
import React from 'react';
import map from 'lodash/map';
import noop from 'lodash/noop';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react';

import AccessWarning from '../../../../components/access_warning';
import ActionsCards from './actions_cards';
import Body from '../../../../components/body';
import Button from '../../../../components/button_with_icon';
import Dialog from '../../../../components/dialog';
import PageHeader from '../../../../components/page_header';
import PageTitle from '../../../../components/page_title';
import Title from '../../../../components/title';
import theme from '../../../../theme';
import { LABEL_TRIGGER_TYPES } from '../../constants';
import { css } from '../../../../components/styling';
import { track } from '../../../../util/track';
import { withUseRole } from '../../../../lib/hooks/useRole';

@observer
class Index extends React.Component {
  static propTypes = {
    deleteAction: PropTypes.func,
    loading: PropTypes.bool,
    actions: PropTypes.array,
  };

  state = {
    deleteAction: noop,
    loading: false,
    showDialog: false,
    actions: [],
  };

  mapActions = () => {
    const { actions } = this.props;

    const newActions = [...actions];
    newActions.sort((a, b) => b.id - a.id);

    return map(newActions, (eachAction) => {
      const {
        action,
        channel,
        filter_type,
        frequency,
        id,
        live,
        name,
        score_name,
      } = eachAction;

      return {
        action,
        channel: {
          type: channel,
          label: '',
        },
        frequency: {
          type: frequency,
          label: frequency,
        },
        id,
        live,
        name,
        scoreName: score_name,
        trigger: {
          type: filter_type,
          label: LABEL_TRIGGER_TYPES[filter_type],
        },
      };
    });
  };

  openDeleteDialog = (action) => (id) => {
    this.setState({
      id,
      showDialog: true,
      action,
    });
  };

  confirmDeleteDialog = () => {
    const { id, actions } = this.state;
    this.props.deleteAction(actions)(id);
    this.setState({
      id: null,
      showDialog: false,
      actions: null,
    });
  };

  render() {
    const { loading, actions, checkPermission } = this.props;
    const { showDialog } = this.state;
    let state = 'loading';
    switch (true) {
      case loading:
        state = 'loading';
        break;
      case actions.length > 0:
        state = 'data-ready';
        break;
      default:
        state = 'empty';
    }
    const limitedAccess = checkPermission('action:create');

    return (
      <>
        <Dialog
          message="Are you sure you want to delete action?"
          onConfirm={this.confirmDeleteDialog}
          onClose={() => this.setState({ showDialog: false })}
          opened={showDialog}
          title="Confirm"
        />
        <PageHeader
          actions={[<NewButton disabled={!limitedAccess} />]}
          title={<PageTitle value="Actions" />}
        />
        <Container>
          {state === 'empty' ? (
            <EmptyContainer>
              <Title>
                Trigger and automate actions in other apps with Sherlock data
              </Title>
              <Body
                css={{
                  margin: '.5rem 0 1.5rem',
                }}
              >
                Get started by creating your first action!
              </Body>
              <NewButton disabled={!limitedAccess} />
            </EmptyContainer>
          ) : (
            <ActionsCards
              css={css`
                .tableCard {
                  margin: 0;
                }
              `}
              onClickDeleteItem={this.openDeleteDialog}
              state={state}
              actions={this.mapActions()}
            />
          )}
        </Container>
      </>
    );
  }
}

const Container = (props) => <div css={{ margin: 30 }} {...props} />;

const EmptyContainer = (props) => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      backgroundColor: `${theme.colors.contentBackground}`,
      border: `1px solid ${theme.colors.borderColor}`,
      boxShadow: `0 4px 3px -3px ${theme.colors.lightText}`,
      marginTop: '1rem',
      padding: '3.3rem 1.5rem',
    }}
    {...props}
  />
);
const NewButton = ({ disabled = false }) => {
  const children = (
    <Button disabled={disabled} variant="primary">
      + New Action
    </Button>
  );

  return disabled ? (
    <AccessWarning
      action="create new actions"
      children={children}
      position="end"
    />
  ) : (
    <Link to="/beta/actions/new" onClick={trackNew} children={children} />
  );
};

const trackNew = () => track('Action created');

export default withUseRole(Index);
