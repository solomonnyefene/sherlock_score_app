import API from '../api';
import React, { useEffect, useState } from 'react';
import isEmpty from 'lodash/isEmpty';
import { StoriesAccountSummary } from './stories_account_summary';
import { UserContext } from 'lib/context';

// Public: A wrapper to handle fetching the data that the StoriesAccountSummary
//         relies on.
//
// accountId - An Integer of the account ID.
// scoreId   - An Integer of the score ID.
//
// Return <React.Node>
const Component = ({ accountId, scoreId }) => (
  <ErrorBoundary
    fallback={<p>Unable to load stories. Please try again later</p>}
  >
    <UserContext.Consumer>
      {(user) => <StoriesSummary {...{ accountId, scoreId }} user={user} />}
    </UserContext.Consumer>
  </ErrorBoundary>
);

// Public: A wrapper to handle fetching the data that the StoriesAccountSummary
//         relies on.
//
// accountId - An Integer of the account ID.
// scoreId   - An Integer of the score ID.
// user      - An Object representing the current user:
//             :features - An Object where the keys are the feature name and
//                         the value is the enabled state of that feature
//                         for that user.
//
// Return <React.Node>
const StoriesSummary = ({
  accountId,
  scoreId,
  user: { features: { stories = false } = {} },
}) => {
  const [data, setData] = useState({});
  useEffect(() => {
    if (!stories) return;
    API.get(
      `/app/scores/${scoreId}/account_stories/${accountId}`
    ).then((response) => setData(response));
  }, [accountId, scoreId, stories]);
  if (!stories || isEmpty(data)) return null;
  return (
    <StoriesAccountSummary
      {...{
        accountName: data.name,
        activationRate: data.activation_rate,
        activeUserIncrease: data.active_user_increase,
        adoptionRateAllTime: data.adoption_rate_all_time,
        adoptionRateRecent: data.adoption_rate_recent,
        eventUsageDecreased: data.event_usage_decreased,
        eventUsageIncreased: data.event_usage_increased,
        eventsNotTriggered: data.events_not_triggered,
        firstSeen: data.first_seen,
        incompleteSteps: data.incomplete_steps,
        lastActiveUser: data.last_active_user_name,
        lastSeen: data.last_seen,
        mostEngagedUserName: data.most_engaged_user_name,
        mostEngagingEventsNotUsed: data.most_engaging_events_not_used,
        mostEngagingEventsUsed: data.most_engaging_events_used,
        newlyActiveUsers: data.newly_active_user_list,
        newlyInactiveUsers: data.newly_inactive_user_list,
        recentlyDisengagedUsers: data.recently_disengaged_user_list,
        recentlyEngagedEvents: data.recently_engaged_events,
        recentlyEngagedUsers: data.recently_engaged_user_list,
        score: data.score,
        scoreChange30d: data.score_change_30d,
        scoreChange7d: data.score_change_7d,
        scoreLookback: data.lookback,
        topEvents90Days: data.top_events_90_days,
        topEventsAllTime: data.top_events_all_time,
      }}
    />
  );
};

class ErrorBoundary extends React.Component {
  state = {
    error: null,
    hasError: false,
  };

  static getDerivedStateFromError(error) {
    return {
      error,
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.log(error, errorInfo);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export default Component;
