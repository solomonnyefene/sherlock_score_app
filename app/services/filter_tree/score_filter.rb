module FilterTree
  class ScoreFilter < FilterTree::Filter
    attr_reader :db, :type, :comparison_mode, :comparison_string, :min, :max

    COMPARISON_MODES = %w(
      equals
      greater_than
      less_than
      greater_than_or_equal_to
      less_than_or_equal_to
      in_range
    ).freeze

    validates :type, format: { with: /\Ascore\z/ }

    validates :comparison_mode, inclusion: { in: COMPARISON_MODES, message: "must be one of #{COMPARISON_MODES.map(&:inspect).join(', ')}" }
    validates :comparison_string, presence: true, numericality: { only_float: true, greater_than_or_equal_to: 0 }, unless: :ranged?
    validates :min, numericality: { only_float: true, greater_than_or_equal_to: 0 }, if: :ranged?
    validates :max, numericality: { only_float: true, greater_than_or_equal_to: 0 }, if: :ranged?
    validate :range_is_valid, if: :ranged?
    validates :profile_id, presence: true, numericality: { only_integer: true }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @comparison_mode = attrs[:comparisonMode]
      @comparison_string = attrs[:comparisonString].to_f / 100
      @min = attrs[:comparisonRangeMin].to_f / 100
      @max = attrs[:comparisonRangeMax].to_f / 100
    end

    def to_h
      super.merge(
        comparisonMode: comparison_mode,
        comparisonString: (comparison_string * 100).to_i.to_s,
        comparisonRangeMin: (min * 100).to_i,
        comparisonRangeMax: (max * 100).to_i,
      ).compact.with_indifferent_access
    end

    def to_sql
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      %[
        SELECT groups.id AS group_id
        FROM groups
        LEFT JOIN (
          SELECT group_id, AVG(score) AS score
          FROM user_calculations
          INNER JOIN user_groups USING (user_id)
          WHERE profile_id = #{db.escape(profile_id)}
            AND raw_score > 0
            AND user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY 1
        ) group_scores ON groups.id = group_id
        WHERE IFNULL(score, 0.0) #{where_sql}
      ]
    end

    def user_sql
      %[
        SELECT users.id AS user_id
        FROM users
        INNER JOIN profile_users ON users.id = user_id
        LEFT JOIN user_calculations USING (user_id, profile_id)
        WHERE profile_id = #{db.escape(profile_id)}
          AND IFNULL(score, 0.0) #{where_sql}
      ]
    end

    private

    def where_sql
      comparison_score = db.escape(comparison_string)
      case comparison_mode
      when 'equals' then "= #{comparison_score}"
      when 'greater_than' then "> #{comparison_score}"
      when 'less_than' then "< #{comparison_score}"
      when 'greater_than_or_equal_to' then ">= #{comparison_score}"
      when 'less_than_or_equal_to' then "<= #{comparison_score}"
      when 'in_range' then "BETWEEN #{db.escape(min)} AND #{db.escape(max)}"
      end
    end

    def ranged?
      comparison_mode == 'in_range'
    end

    def range_is_valid
      if min.is_a?(Integer) && max.is_a?(Integer) && min >= max
        errors.add(:min, 'must be less than max')
      end
    end
  end
end
