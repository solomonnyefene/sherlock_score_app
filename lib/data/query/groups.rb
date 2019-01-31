module Query
  class Groups < ::Query::Query
    protected

    FIELDS_THAT_NEED_USERS = %i[
      score
      score_yesterday
      score_last_period
      score_change
    ].freeze

    def defaults
      {
        # Whether to filter out groups that aren't part of the profile. A group is part of the
        # profile if it has at least one non-blacklisted user that's part of the profile. If this
        # is false, groups outside the profile are included but have NULL scores
        profile_groups_only: true,

        # The trait to use when determining the group's name
        name_trait: nil,
        name_trait_scope: nil, # user/group

        # Whether to omit blacklisted users/groups
        respect_blacklist: true, # takes precedence over the following two flags
        respect_user_blacklist: true,
        respect_group_blacklist: true,

        # Match groups with a tracking ID or name that matches this search term
        matches: nil,

        # Only include groups that are present in the specified semijoin query
        semijoin: nil,

        # Optional field to order by
        order_by: nil,
        desc: true,

        # Optional pagination options
        limit: nil,
        offset: nil,

        # Fields to include in the output
        include: {
          id: true,
          tracking_id: true,
          name: false,
          active_users: true,
          score: false,
          score_yesterday: false,
          score_last_period: false,
          score_change: false
        }
      }
    end

    def check
      super

      if include?(:name)
        raise 'missing name trait scope' unless @options[:name_trait_scope]
        scope = @options[:name_trait_scope] = @options[:name_trait_scope].to_sym
        raise 'invalid name trait scope' unless %i[user group].include?(scope)
      end

      order_by = @options[:order_by]
      raise 'invalid order by field' if order_by && order_by.to_s !~ /^[a-z_]+$/
    end

    def select
      select = []
      select << 'groups.id' if include?(:id)
      select << 'groups.tracking_id' if include?(:tracking_id)

      select << "#{name_field} AS name" if include?(:name)

      select << 'user_summary.active_users' if include?(:active_users)

      select << 'user_summary.avg_score AS score' if include?(:score)
      select << 'user_summary.avg_score_yesterday AS score_yesterday' if include?(:score_yesterday)
      select << 'user_summary.avg_score_last_period AS score_last_period' if include?(:score_last_period)

      if include?(:score_change)
        select << '(user_summary.avg_score - user_summary.avg_score_yesterday) AS score_change'
      end

      select
    end

    def from
      'groups'
    end

    def joins
      joins = []

      if include?(*FIELDS_THAT_NEED_USERS) || user_scoped_name?
        user_summary = UserSummary.new(
          profile_users_only: false,
          profile_id: @options[:profile_id],
          group_id: @options[:group_id],
          respect_blacklist: @options[:respect_blacklist],
          respect_user_blacklist: @options[:respect_user_blacklist],
          respect_group_blacklist: false, # handled elsewhere
          name_trait: @options[:name_trait],
          group_by: :group_id,
          include: {
            profile_users: @options[:profile_groups_only],
            active_users: include?(:active_users),
            name: user_scoped_name? && (include?(:name) || @options[:matches]),
            avg_score: include?(:score, :score_change),
            avg_score_yesterday: include?(:score_yesterday),
            avg_score_last_period: include?(:score_last_period)
          }
        )

        @args.concat(user_summary.args)
        joins << "LEFT JOIN (#{user_summary.sql}) user_summary ON user_summary.group_id = groups.id"
      end

      joins << trait_join(@options[:name_trait], as: :name_trait) unless user_scoped_name?

      joins
    end

    def where
      where = []

      if @options[:matches]
        fields = %w[groups.tracking_id] + [name_field]
        clauses = fields.map do |field|
          @args << @options[:matches]
          "LOWER(#{field}) LIKE LOWER(CONCAT('%', ?, '%'))"
        end

        where << "(#{clauses.join(' OR ')})"
      end

      where << "groups.id IN (#{@options[:semijoin]})" if @options[:semijoin]

      if @options[:respect_blacklist] && @options[:respect_group_blacklist]
        where << "groups.id NOT IN (#{BLACKLISTED_GROUPS})"
      end

      where << 'user_summary.profile_users > 0' if @options[:profile_groups_only]

      where
    end

    def order
      order = []

      field = @options[:order_by]
      if field
        order << "#{field} #{@options[:desc] ? 'DESC' : ''}"
      end

      order << ['groups.id']
      order
    end

    private

    def user_scoped_name?
      include?(:name) && @options[:name_trait_scope] == :user
    end

    def name_field
      user_scoped_name? ? 'user_summary.name' : 'name_trait.last_value'
    end

    def trait_join(trait_name, as:)
      @args << trait_name
      "LEFT JOIN group_traits_with_values #{as} ON groups.id = #{as}.group_id AND #{as}.trait_name = ?"
    end
  end
end
