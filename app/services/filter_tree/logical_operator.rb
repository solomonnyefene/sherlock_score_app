module FilterTree
  class LogicalOperator < FilterTree::Filter
    LOGICAL_OPERATORS = %w(and or xor).freeze

    attr_reader :operands, :type

    validates :type, inclusion: {
      in: LOGICAL_OPERATORS,
      message: "must be one of #{LOGICAL_OPERATORS.map(&:inspect).join(', ')}"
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

    def build_query
      operands.each { |operand| @args.concat(operand.args) }

      return match_any if operands.length == 1

      case type
      when 'and'
        match_exactly(operands.length)
      when 'xor'
        match_exactly(1)
      else
        match_any
      end
    end

    private

    def match_exactly(count)
      %[
        SELECT #{id_field}
        FROM (
          (
            #{operands.map(&:sql).join(' ) UNION ALL ( ')}
          )
        ) candidates
        #{where}
        GROUP BY #{id_field}
        HAVING COUNT(*) = #{count}
      ]
    end

    def match_any
      %[
        SELECT #{id_field}
        FROM (
          (#{operands.map(&:sql).join(' ) UNION ( ')})
        ) candidates
        #{where}
      ]
    end

    def id_field
      user_segment? ? 'user_id' : 'group_id'
    end

    def where
      clauses = []
      if account_segment?
        if profile_filter?
          @args << profile_id
          clauses << %[
            group_id IN (
              SELECT group_id
              FROM user_groups
              INNER JOIN profile_users USING (user_id)
              WHERE profile_id = ?
                AND user_id NOT IN (#{BLACKLISTED_USERS})
            )
          ]
        end
        clauses << "group_id NOT IN (#{BLACKLISTED_GROUPS})"
      else
        if profile_filter?
          @args << profile_id
          clauses << "user_id IN (SELECT user_id FROM profile_users WHERE profile_id = ?)"
        end
        clauses << "user_id NOT IN (#{BLACKLISTED_USERS})"
        clauses << "user_id NOT IN (#{BLACKLISTED_GROUP_USERS})"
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
