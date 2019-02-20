module FilterTree
  class LastActiveFilter < FilterTree::Filter
    attr_reader :score_id

    validates :score_id, presence: true, numericality: { only_integer: true }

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
      query = ::Query::Groups.new(
        profile_id: score_id,
        respect_group_blacklist: false,
        respect_user_blacklist: true,
        timezone: timezone,
        implicit_sort: false,
        include: { id: true, last_seen_days_ago: true }
      )

      @args = query.args

      %(
        SELECT id AS group_id
        FROM (#{query.sql}) group_list
        WHERE last_seen_days_ago #{date_range&.to_sql || 'IS NOT NULL'}
      )
    end

    def user_sql
      query = ::Query::Users.new(
        profile_id: score_id,
        respect_blacklist: false,
        timezone: timezone,
        implicit_sort: false,
        include: { id: true, last_seen_days_ago: true }
      )

      @args = query.args

      %(
        SELECT id AS user_id
        FROM (#{query.sql}) user_list
        WHERE last_seen_days_ago #{date_range&.to_sql || 'IS NOT NULL'}
      )
    end
  end
end
