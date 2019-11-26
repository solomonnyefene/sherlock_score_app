import React from 'react';
import { withRouter } from 'react-router-dom';
import PageTitle from 'components/page_title';
import Button from './button';
import Info from './info';
import { css } from 'components/styling';
import compose from 'lib/compose';
import { percentage } from 'util/format';

export default compose(withRouter)(
  ({ name, id, live, sent, opened, clicked, replied, history }) => {
    const badges = [
      {
        text: live ? 'Live' : 'Paused',
        type: `${live ? '' : 'in'}active`
      }
    ];

    const moreActions = [
      {
        id: 'act_1',
        label: 'Delete',
        key: 'delete-action',
        onPress: () => deleteAlert(id)
      }
    ];

    const deleteAlert = id => {};

    const handlePercentage = value => {
      return value ? percentage(value) : 'N/A';
    };

    return (
      <Container>
        <MainContainer>
          <div>
            <span onClick={() => history.push(`/emails/${id}`)}>
              <PageTitle clickable value={name} badges={badges} />
            </span>
            <Subtitle>Score Profile: Trial accounts</Subtitle>
          </div>
          <InfoContainer>
            <Info title="Sent" value={sent || 'N/A'} />
            <Info title="Opened" value={handlePercentage(opened)} />
            <Info title="Clicked" value={handlePercentage(clicked)} />
            <Info title="Replied" value={handlePercentage(replied)} />
          </InfoContainer>
        </MainContainer>
        <Button label="More" options={moreActions} />
      </Container>
    );
  }
);

const Container = props => (
  <div
    css={{
      display: 'flex',
      boxShadow: '0 4px 3px -3px #acacac',
      border: '1px solid #DCDCDC',
      backgroundColor: '#ffffff',
      padding: '1rem',
      width: '100%',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}
    {...props}
  />
);

const MainContainer = props => (
  <div
    css={css`
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 65%;
    `}
    {...props}
  />
);

const InfoContainer = props => (
  <div
    css={css`
      display: flex;
      align-items: center;

      * {
        margin: 0 0.5rem;
      }
    `}
    {...props}
  />
);

const Subtitle = props => (
  <span
    css={{
      fontSize: '14px',
      padding: '8px'
    }}
    {...props}
  />
);
