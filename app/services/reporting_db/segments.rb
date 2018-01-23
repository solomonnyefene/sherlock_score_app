module ReportingDB
  class Segments < ReportingDB::Base
    def self.overview(ranges:, lookback: 7)
      cases = []

      ranges.each do |r|
        cases << build_case(*r)
      end

      query(%(
        SELECT
          t.range AS name,
          count(*) AS count,
          ROUND(avg(t.score) * 100, 1) AS avgScore
        FROM (
          SELECT CASE
            #{cases.join(' ')}
            END AS `range`,
            score
          FROM current_user_scores_#{lookback}d) t
        GROUP BY name
        ORDER BY avgScore DESC;
      ).squish)
    end

    def self.build_case(min, max, name)
      "WHEN score > #{escape(min)} AND score < #{escape(max)} THEN '#{escape(name)}'"
    end
  end
end
