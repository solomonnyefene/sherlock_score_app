module ReportingDB
  module ScoresQueries
    include Snippets

    def score_quantiles(profile_id, bins: 4, **_options)
      query(
        %[
          SELECT
            CAST(CEIL(score * #{escape(bins)}) AS UNSIGNED) AS bucket,
            COUNT(*) AS count
          FROM user_calculations
          WHERE user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
            AND profile_id = ?
            AND score > 0
          GROUP BY 1
          ORDER BY bucket DESC
        ], profile_id
      ).to_a
    end
  end
end
