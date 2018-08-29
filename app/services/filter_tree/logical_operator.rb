module FilterTree
  class LogicalOperator < FilterTree::Filter
    include ReportingDB::Blacklist

    LOGICAL_OPERATORS = %w(and).freeze

    attr_reader :operands

    validates :type, inclusion: {
      in: LOGICAL_OPERATORS,
      message: "must be #{LOGICAL_OPERATORS.map(&:inspect).join(', ')}"
    }
    validates :operands, presence: true
    validate :children

    def initialize(db:, timezone:, operands: nil, **attrs)
      operands ||= []
      convert_kwargs_to_camel_case!(attrs)
      super
      @operands = operands.map do |operand|
        FilterTree::Filter.from_type(db: db, timezone: timezone, scope: scope, profile_id: profile_id, **operand)
      end
    end

    def to_h
      super.merge(operands: operands.map(&:to_h)).compact.with_indifferent_access
    end

    # This should select DISTINCT group_id if the scope if group
    def to_sql
      # FIXME: enable this optimization once subqueries return distinct users/groups from the profile
      # return operands.first.to_sql if operands.length == 1

      id = user_segment? ? "user_id" : "group_id"

      %[
        SELECT #{id}
        FROM (
          (
            #{operands.map(&:to_sql).join(' ) UNION ALL ( ')}
          )
        ) #{id}s
        #{where}
        GROUP BY #{id}
        HAVING COUNT(*) = #{operands.length}
      ].squish
    end

    private

    def where
      clauses = []
      if account_segment?
        if profile_filter?
          clauses << %[
            group_id IN (
              SELECT group_id
              FROM user_groups
              INNER JOIN profile_users USING (user_id)
            )
          ].squish
        end
        clauses << "group_id NOT IN (#{BLACKLISTED_GROUPS})"
      else
        if profile_filter?
          clauses << "user_id IN (SELECT user_id FROM profile_users WHERE profile_id = #{db.escape(profile_id)})"
        end
        clauses << "user_id NOT IN (#{BLACKLISTED_USERS})"
      end
      "WHERE #{clauses.join(' AND ')}"
    end

    def children
      unless operands.all?(&:valid?)
        messages = operands.flat_map { |operand| operand.errors.full_messages }

        messages.each { |message| errors.add(:base, message) }
      end
    end
  end
end
