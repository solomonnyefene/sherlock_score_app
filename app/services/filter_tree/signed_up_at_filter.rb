module FilterTree
  class SignedUpAtFilter < FilterTree::Filter
    attr_reader :type, :score_id

    validates :type, format: { with: /\Asigned_up_at\z/ }

    # FIXME: only need score_id if date_range is the "score_config" preset
    # validates :score_id, presence: true, numericality: { only_integer: true }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @score_id = attrs[:scoreId]
    end

    def date_range_input
      return unless @date_range_input

      @date_range_input.merge(score_id: @score_id).compact
    end

    def to_h
      super.merge(scoreId: score_id).compact.with_indifferent_access
    end

    def build_query
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      %[
        SELECT groups.id AS group_id
        FROM groups
        LEFT JOIN group_trait_values gtv
           ON gtv.group_id = groups.id
          AND gtv.trait_id = (SELECT id FROM group_traits WHERE name = '#{CREATED_AT_TRAIT}')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        LEFT JOIN (
           SELECT group_id, MIN(#{tenure_expr('tv.value')}) AS min_created_at
           FROM user_groups
           INNER JOIN user_trait_values utv
              ON utv.user_id = user_groups.user_id
             AND utv.trait_id = (SELECT id FROM user_traits WHERE name = '#{CREATED_AT_TRAIT}')
           INNER JOIN trait_values tv ON tv.id = last_value_id
           WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
           GROUP BY group_id
        ) min_created_at ON min_created_at.group_id = groups.id
        WHERE #{"IFNULL(#{tenure_expr('tv.value')}, min_created_at)"} #{where_sql}
      ]
    end

    def user_sql
      %[
        SELECT user_id
        FROM user_traits_with_values
        WHERE trait_name = '#{CREATED_AT_TRAIT}'
          AND #{tenure_expr('last_value')} #{where_sql}
      ]
    end

    private

    def where_sql
      return 'IS NOT NULL' if date_range.nil?

      date_range.to_timestamp_sql
    end
  end
end
