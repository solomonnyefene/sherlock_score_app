module FilterTree
  class LogicalOperator < FilterTree::Filter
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
        FilterTree::Filter.from_type(db: db, timezone: timezone, scope: scope, **operand)
      end
    end

    def to_h
      super.merge(operands: operands.map(&:to_h)).compact.with_indifferent_access
    end

    # This should select DISTINCT group_id if the scope if group
    def to_sql
      id = scope === "user" ? "user_id" : "group_id"
      blacklist = scope === "user" ? "user_blacklist" : "group_blacklist"

      %[
        SELECT DISTINCT #{id}
        FROM (
          (
            #{operands.map(&:to_sql).join(' ) UNION ALL ( ')}
          )
        ) #{id}s
        WHERE #{id} NOT IN (SELECT #{id} FROM #{blacklist})
        GROUP BY #{id}
        HAVING COUNT(*) = #{operands.length};
      ].squish
    end

    private

    def children
      unless operands.all?(&:valid?)
        messages = operands.flat_map { |operand| operand.errors.full_messages }

        messages.each { |message| errors.add(:base, message) }
      end
    end
  end
end
