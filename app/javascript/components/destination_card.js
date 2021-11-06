import Body from './body';
import React from 'react';
import Title from './title';
import { ExternalLink } from './external_link';
import { Link } from 'react-router-dom';
import { groupBy } from 'lodash';
import { inject } from 'mobx-react';
import { useRole } from '../lib/hooks/useRole';

export const DestinationCard = ({
  authorization: { connections = [], id },
  provider: { name, icon, readableName, description },
  scoreId,
}) => {
  const clickable = name !== 'sherlock_chrome_extension';

  const STATUS = {
    slack: <Synced text="Slack synced" />,
    'google-oauth2': (
      <Synced active={!!id} text={`${!id ? 'Not ' : ''}Connected`} />
    ),
  };
  const { checkPermission } = useRole();
  const [
    hasEditPermission,
    hasDeletePermission,
    hasCreatePermission,
  ] = checkPermission([
    'connection:update',
    'connection:delete',
    'connection:create',
  ]);

  return (
    <WithLink
      clickable={hasEditPermission && clickable}
      connected={Boolean(id)}
      name={name}
      scoreId={scoreId}
    >
      <div className="flex flex-col flex-1 p-6 border border-gray-300 border-solid shadow-xs">
        <div className="flex items-start justify-between mb-4">
          <div
            className="inline-block w-12 h-12 mb-3 align-middle bg-no-repeat bg-contain"
            style={{ backgroundImage: `url(${icon})` }}
          />
          {name === 'sherlock_chrome_extension' && <Extension />}
          {Boolean(id) &&
            (STATUS[name] || <ScoreCount connections={connections} />)}
        </div>
        <div>
          <Title>{readableName}</Title>
          <Body>{description}</Body>
        </div>
      </div>
    </WithLink>
  );
};

const WithLink = ({ children, clickable, connected, name, scoreId }) =>
  clickable ? (
    <Link
      to={{
        pathname: `/scores/${scoreId}/destinations/${name}`,
        state: { connected },
      }}
      children={children}
    />
  ) : (
    children
  );

const ScoreCount = ({
  connections = [],
  showStatus = false,
  text = () => {},
}) => {
  const activeConnections = connections.filter((c) => c.active);
  const connectionsByScore = groupBy(activeConnections, 'score_id');
  const count = Object.keys(connectionsByScore).length;

  return (
    <Synced
      active={showStatus ? count : true}
      text={text(count) || `${count} score profiles synced`}
    />
  );
};

const Extension = () => (
  <ExternalLink to="https://chrome.google.com/webstore/detail/sherlock/anafhchpaoamodnanlgfnaockjlaplii">
    <em>View in Chrome store</em>
  </ExternalLink>
);

const Synced = ({ active = true, text }) => (
  <div className="flex items-center justify-end h-4">
    <div
      className={`${
        active ? 'bg-green-500' : 'bg-gray-400'
      } w-3 h-3 mr-2 rounded-full`}
    />
    <em className="text-sm">{text}</em>
  </div>
);

const WithData = ({ scoresStore, ...props }) => (
  <DestinationCard scoreId={scoresStore.currentScoreId} {...props} />
);

export default inject('scoresStore')(WithData);
