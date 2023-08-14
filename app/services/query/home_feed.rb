module Query
  class HomeFeed < ::Query::Query
    def initialize(options)
      super(options)
    end

    private

      def select
        select = []
        select << "*"
        select
      end

      def from
        "home_feeds"
      end

      def where
        where = []

        if @options[:type]
          @args << @options[:type]
          where << "type = ? "
        end
        if  @options[:scope]
          @args << @options[:scope]
          where << "scope = ?"
        end
        if @options[:subject_id]
          @args << @options[:subject_id]
          @args << @options[:scope]
          where << "subject_id = ?"
        end
        if @options[:alert_id]
          where << "alert_id #{is_in(@options[:alert_id])}"
        end

        def limit
          @options[:size].to_i || 20
        end

        def offset
          page * limit
        end

        def page
          curr_page = @options[:page].to_s
          curr_page = curr_page.to_i < 1 ? 1 : curr_page.to_i
          return curr_page - 1
        end
        def order
          ["timestamp desc"]
        end
        where
      end
  end
end
