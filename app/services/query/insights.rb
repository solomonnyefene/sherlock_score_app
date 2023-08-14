module Query
  class Insights < ::Query::Query
    private

      VALID_STATUSES = %i[
        succeeded
        failed
      ].freeze

      COLUMNS = %i[
        triggered_at
        alert_id
        connection
        parent_subject_id
        subject_id
        scope
        status
        group_id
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
            triggered_at: true,
            email: true,
            alert_id: true,
            connection: true,
            group_id: false,
            subject_id: true,
            parent_subject_id: true,
            scope: true,
            status: true,
          }
        }
      end

      def check
        super

        raise "an alert ID is required" unless @options[:alert_id]
        raise "scope is required" unless @options[:scope]

        if @options[:status].present?
          raise "invalid status option" unless VALID_STATUSES.include?(@options[:status].to_sym)
        end

        # order_by = @options[:order_by]
        # raise 'invalid order by field' if order_by && order_by.to_s !~ /^[a-z0-9_]+$/
      end

      def select
        select = includes.keys.flat_map { |field| send(field) }
        select << "IFNULL(NULLIF(#{name_field}, ''), 'No Name') AS account_name" #if  @options[:scope] != "user"
      end

      def from
        "insights"
      end

      def joins
        joins = []
        joins << %(
        LEFT JOIN #{@options[:scope]}s  ON insights.subject_id = #{@options[:scope]}s.id
      )
        if include?(:email) && @options[:scope] == "user"
          joins << trait_join(:user, "email", as: :email_trait)
        end

        if @options[:scope] == "user"
          joins << "LEFT JOIN user_groups ON user_groups.user_id = users.id"
          joins << "LEFT JOIN groups ON user_groups.group_id = groups.id"
        end

        joins << trait_join(:group, @options[:name_trait], as: :name_trait)

        if include?(:account_name)

        end

        return joins
      end

      def email
        @options[:scope] == "user" ? "email_trait.value AS email" : "'na' as email"
      end

      def name_field
        "name_trait.value" # if @options[:scope] != 'user'
      end

      def group_id
        "user_groups.group_id as group_id" if @options[:scope] != "user"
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
        order = []
        order << "triggered_at desc"
        field = @options[:order_by]
        if field
          order << "#{field} #{@options[:desc] ? 'DESC' : ''}"
        end

        order
      end
  end
end
