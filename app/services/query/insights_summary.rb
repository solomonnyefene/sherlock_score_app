module Query
  class InsightsSummary < ::Query::Query
    private

      COLUMNS = %i[
          total_insights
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
          triggered_at: nil,

          # Optional field to order by
          order_by: nil,
          desc: true,

          # Optional pagination options
          limit: nil,
          offset: nil,

          include: {
              total_insights: true
          }
        }
      end

      def check
        super
      end

      def select
        select = []
        select << "COUNT(*) AS total_insights" if include?(:total_insights)
        select
      end

      def from
        "insights"
        end

      def joins
        []
      end

      def where
        where = []

        if @options[:alert_id]
          where << "alert_id #{is_in(@options[:alert_id])}"
        end

        if @options[:connection]
          @args << @options[:connection]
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

        if @options[:triggered_at]
          @args << @options[:triggered_at]
          where << "triggered_at = ?"
        end

        if @options[:scope]
          @args << @options[:scope]
          where << "scope = ?"
        end

        where
        end

      def order
        []
      end
  end
end
