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
  
        if @options[:alert_id]
          where << "alert_id #{is_in(@options[:alert_id])}"
        end
  
        if @options[:connection]
          @args << @options[:connection]
          where << 'target_id = ?'
        end
  
        if @options[:status]
          @args << @options[:status]
          where << 'status = ?'
        end
  
        if @options[:subject_id]
          @args << @options[:subject_id]
          where << 'subject_id = ?'
        end
  
        if @options[:triggered_at]
          @args << @options[:triggered_at]
          where << 'triggered_at = ?'
        end
  
        if @options[:scope]
          @args << @options[:scope]
          where << 'scope = ?'
        end
  
        where
      end
    end


   
end