module ReportingDB
  class Segments < ReportingDB::Base
    def self.overview(ranges:, lookback: 7, product:)
      cases = ranges.map { |range| build_case(*range) }.join(' ')

      query(%[
        SELECT
          t.range AS name,
          count(*) AS count,
          ROUND(avg(t.score) * 100, 1) AS avgScore
        FROM (
          SELECT CASE
            #{cases}
            END AS `range`,
            score
          FROM #{database_for(product)}.current_user_scores_#{lookback}d) t
        GROUP BY name
        ORDER BY avgScore DESC;
      ].squish)
    end

    def self.build_case(min, max, name)
      "WHEN score > #{escape(min)} AND score < #{escape(max)} THEN '#{escape(name)}'"
    end
  end
end
