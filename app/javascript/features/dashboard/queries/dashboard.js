import gql from 'graphql-tag';

export const query = gql`
  query Dashboard($scoreId: Int!) {
    score(id: $scoreId) {
      id
      name
      lookback
      lastExport: last_export
      summary {
        activeUsers: active_users
        avgScore: avg_score
        scoreOverTime: score_over_time {
          avgScore: avg_score
          totalScore: total_score
        }
        totalScore: total_score
      }
      quantiles {
        bucket
        count
        segmentId: segment_id
      }
      scoreOverTime: over_time {
        daysAgo: days_ago
        avgScore: avg_score
        totalScore: total_score
      }
      activeUsersOvertime: active_users_over_time{
        daysAgo: days_ago
        activeUsers: active_users
      }
      breakdown {
        id
        name
        totalEvents: total_events
        weight
        totalWeight: total_weight
        percentOfTotalScore: percent_of_total_score
      }
    }
    users(score_id: $scoreId, first: 10, order: DESC, by: "score") {
      results {
        id
        email
        score
        scoreChange: score_change
        scoreLastPeriod: score_last_period
        trendingIndicator: trending_indicator
        events {
          name
          count
        }
      }
    }
    accounts(score_id: $scoreId, first: 10, order: DESC, by: "score") {
      results {
        id
        name
        score
        tracking_id
      }
    }
  }
`;
