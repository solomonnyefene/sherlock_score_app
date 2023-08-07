module Query
  class HomeFeed < ::Query::Query

    def initialize(options)
      super(options)
    end

    private

    def select
      select = []
      select << '*'
      select
    end

    def from
      'home_feeds'
    end

    def where
      where = []

      if @options[:type]
        @args << @options[:type]
        where << "type = ? "
      end
      if @options[:subject_id] && @options[:scope]
        @args << @options[:subject_id]
        @args << @options[:scope]
        where << "subject_id = ?  and scope = ?"
      end
      if @options[:subject_id].blank? && @options[:scope]
        @args << @options[:scope]
        where << "scope = ?"
      end

      def limit
        @options[:size] || 20
      end

      def offset
      (((@options[:page].to_s.empty? ? "1" : @options[:page]).to_i || 1) - 1) * limit
      end


      def order
        ["timestamp desc"]
      end


      if @options[:alert_id]
        where << "alert_id #{is_in(@options[:alert_id])}"
      end

      where
    end
  end
end
