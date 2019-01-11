module FilterTree
  class SignedUpAtFilter < FilterTree::Filter
    attr_reader :db, :type

    validates :type, format: { with: /\Asigned_up_at\z/ }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)
    end

    def to_sql
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      # FIXME: test me!
      # FIXME: blacklisted users should be excluded from the subquery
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
           GROUP BY group_id
        ) min_created_at ON min_created_at.group_id = groups.id
        WHERE #{"IFNULL(#{tenure_expr('tv.value')}, min_created_at)"} #{where_sql}
      ]
    end

    def user_sql
      # FIXME: test me!
      %[
        SELECT users.id AS user_id
        FROM users
        INNER JOIN user_trait_values utv
           ON utv.user_id = users.id
          AND utv.trait_id = (SELECT id FROM user_traits WHERE name = '#{CREATED_AT_TRAIT}')
        INNER JOIN trait_values tv ON tv.id = last_value_id
        WHERE #{tenure_expr('tv.value')} #{where_sql}
      ]
    end

    private

    def where_sql
      return 'IS NOT NULL' if date_range.nil?

      date_range.to_timestamp_sql
    end

    def score
      @score ||= Score.find(score_id)
    end
  end
end
