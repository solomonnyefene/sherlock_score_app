require 'rails_helper'

RSpec.describe ReportingDB::Writes do
  let(:profile_id) { 1 }

  let(:lookback) { 7 }

  let(:pageview) { fixtures.event(:pageview) }

  let(:weights) do
    [
      {id: pageview.id, weight: 1}
    ]
  end

  before do
    (1..10).each do |i|
      fixtures
        .user("user_#{i}")
        .profiles(profile_id)
        .events_by_day(pageview: Array.new(i, -1))
    end
  end

  before { db.refresh!(profile_id, event_weights: weights) }

  def user_scores
    db.query(%[
      SELECT
        tracking_id,
        score
      FROM users
      LEFT JOIN (
        SELECT
          user_id,
          1 - EXP(SUM(score)
                  * (SELECT -lambda FROM score_parameters
                     WHERE duration = #{lookback}
                     AND profile_id = #{profile_id}))
            AS score
        FROM user_event_scores_by_day
        WHERE profile_id = #{profile_id}
        GROUP BY user_id
      ) scores ON users.id = scores.user_id
      ORDER BY 1
    ]).to_a.map(&:symbolize_keys)
  end

  it 'foo' do
    p user_scores
  end
end
