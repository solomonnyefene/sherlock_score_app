module Query
  class TargetExecutionSummary < ::Query::Query
    private

      VALID_STATUSES = %i[
        action_required
        scheduled
        succeeded
        failed
        deleted
      ].freeze

      COLUMNS = %i[
        total_target_executions
      ].freeze

      def initialize(options)
        COLUMNS.each do |col|
          self.class.send(:define_method, col.to_s) { col.to_s }
        end

        super(options)
      end

      def defaults
        {
          alert_id: nil,
          target_id: nil,
          subject_id: nil,
          status: nil,
          scope: nil,

          include: {
            total_target_executions: true
          }
        }
      end

      def check
        super
      end

      def select
        select = []
        select << "COUNT(*) AS total_target_executions" if include?(:total_target_executions)
        select
      end

      def from
        "target_executions"
      end

      def joins
        []
      end

      def where
        where = []
        if @options[:alert_id]
          where << "alert_id #{is_in(@options[:alert_id])}"
          where << "status = '#{@options[:status]}'"

        end
      end

      def order
        []
      end
  end
end
