module Queries
  class SegmentsController < Queries::QueryController
    def run
      sql = "
        SELECT user_id,
          SUM(score) as score
        FROM user_event_scores
        WHERE days_ago < #{ days_ago }
        GROUP BY user_id
        ORDER BY score DESC;
      "
      users = $reporting_db.query(sql, as: :array)

      top = users.first[1]
      percentiles = [
        top * 0.9 * 0.75,
        top * 0.9 * 0.5,
        top * 0.9 * 0.25,
        0
      ]

      segments = [
        users.select {|user| user[1] >= percentiles[0] },
        users.select {|user| (user[1] < percentiles[0] and user[1] >= percentiles[1]) },
        users.select {|user| (user[1] < percentiles[1] and user[1] >= percentiles[2]) },
        users.select {|user| (user[1] < percentiles[2] and user[1] >= percentiles[3]) }
      ]

      segment_data = []
      segments.each do |segment|
        sum = 0
        segment.each{ |el| sum += el[1] }
        avg = (sum / segment.count) / (top * 0.9) * 100
        if avg > 100
          avg = 100
        end

        segment_data << {
          count: segment.count,
          average: avg.to_i
        }
      end

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: segment_data
      }
    end
  end
end
