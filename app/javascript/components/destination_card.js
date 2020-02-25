import React from 'react';
import { groupBy } from 'lodash';
import { Link } from 'react-router-dom';

import Body from './body';
import Title from './title';
import theme from '../theme';
import { ExternalLink } from './external_link';
import { inject } from 'mobx-react';

export const DestinationCard = ({
  authorization: { connections, id },
  provider: { name, icon, readableName, description },
  scoreId
}) => {
  const clickable = name !== 'sherlock_chrome_extension';

  const withLink = children =>
    clickable ? (
      <Link
        css={{
          color: theme.colors.darkText
        }}
        to={{
          pathname: `/scores/${scoreId}/destinations/${name}`,
          state: { connected: !!id }
        }}
        children={children}
      />
    ) : (
      children
    );

  return withLink(
    <div
      css={{
        backgroundColor: theme.colors.backgroundColor,
        border: `1px solid ${theme.colors.borderColor}`,
        boxShadow: '0 0 4px rgba(0, 0, 0, 0.075)',
        display: 'flex',
        flex: '1 1 0',
        flexDirection: 'column',
        minWidth: '25%',
        padding: 25,
        transition: 'all .2s ease-in-out'
      }}
    >
      <div
        css={{
          alignItems: 'flex-start',
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 15
        }}
      >
        <div
          css={{
            backgroundImage: `url(${icon})`,
            backgroundPosition: '50%',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'contain',
            display: 'inline-block',
            height: 50,
            marginBottom: 10,
            verticalAlign: 'middle',
            width: 50
          }}
        />
        {name === 'sherlock_chrome_extension' && <Extension />}
        {!!id &&
          (name === 'slack' ? (
            <Synced text="Slack synced" />
          ) : (
            <ScoreCount connections={connections} />
          ))}
      </div>
      <div>
        <Title>{readableName}</Title>
        <Body>{description}</Body>
      </div>
    </div>
  );
};

const ScoreCount = ({ connections = [] }) => {
  const activeConnections = connections.filter(c => c.active);
  const connectionsByScore = groupBy(activeConnections, 'score_id');
  const count = Object.keys(connectionsByScore).length;

  return <Synced text={`${count} score profiles synced`} />;
};

const Extension = () => (
  <ExternalLink to="https://chrome.google.com/webstore/detail/sherlock/anafhchpaoamodnanlgfnaockjlaplii">
    <em>View in Chrome store</em>
  </ExternalLink>
);

const Synced = ({ text }) => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      height: '1rem',
      justifyContent: 'flex-end'
    }}
  >
    <div
      css={{
        backgroundColor: theme.colors.bulletColor,
        borderRadius: '50%',
        height: 12,
        marginRight: 4,
        width: 12
      }}
    />
    <em css={{ fontSize: 14, lineHeight: 14 }}>{text}</em>
  </div>
);

const WithData = ({ scoresStore, ...props }) => (
  <DestinationCard scoreId={scoresStore.currentScoreId} {...props} />
);

export default inject('scoresStore')(WithData);
