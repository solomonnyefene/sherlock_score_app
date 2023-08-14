module Query
  class TargetExecutions < ::Query::Query
    private

      VALID_STATUSES = %i[
        action_required
        scheduled
        succeeded
        failed
        deleted
      ].freeze

      COLUMNS = %i[
        created_at
        updated_at
        refreshed_at
        alert_id
        target_id
        parent_subject_id
        subject_id
        scope
        status
        attempts
        detail
        requests
        responses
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
          refreshed_at: nil,

          # Optional field to order by
          order_by: nil,
          desc: true,

          # Optional pagination options
          limit: nil,
          offset: nil,

          include: {
            created_at: true,
            updated_at: true,
            refreshed_at: true,
            alert_id: true,
            target_id: true,
            subject_id: true,
            parent_subject_id: true,
            scope: true,
            status: true,
            attempts: true,
            detail: true,
            requests: false,
            responses: false
          }
        }
      end

      def check
        super

        raise "an alert or target ID is required" unless @options[:alert_id] || @options[:target_id]

        if @options[:status].present?
          raise "invalid status option" unless VALID_STATUSES.include?(@options[:status].to_sym)
        end

        # order_by = @options[:order_by]
        # raise 'invalid order by field' if order_by && order_by.to_s !~ /^[a-z0-9_]+$/
      end

      def select
        includes.keys.flat_map { |field| send(field) }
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
        end

        if @options[:target_id]
          @args << @options[:target_id]
          where << "target_id = ?"
        end

        if @options[:status]
          @args << @options[:status]
          where << "status = ?"
        end

        if @options[:subject_id]
          @args << @options[:subject_id]
          where << "subject_id = ?"
        end

        if @options[:refreshed_at]
          @args << @options[:refreshed_at]
          where << "refreshed_at = ?"
        end

        if @options[:scope]
          @args << @options[:scope]
          where << "scope = ?"
        end

        where
      end

      def order
        order = []

        field = @options[:order_by]
        if field
          order << "#{field} #{@options[:desc] ? 'DESC' : ''}"
        end

        order
      end
  end
end
