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
        FilterTree::Filter.from_type(db: db, timezone: timezone, **operand)
      end
    end

    def to_h
      super.merge(operands: operands.map(&:to_h)).compact.with_indifferent_access
    end

    def to_sql
      %[
        SELECT DISTINCT user_id
        FROM (
          (
            #{operands.map(&:to_sql).join(' ) UNION ALL ( ')}
          )
        ) user_ids
        GROUP BY user_id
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
