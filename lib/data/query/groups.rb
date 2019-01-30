module Query
  class Groups < ::Query::Query
    protected

    def defaults
      {
        # Optional field to order by
        order_by: nil,
        desc: true,

        # Optional pagination options
        limit: nil,
        offset: nil,

        # Fields to include in the output
        include: {
          id: true,
          tracking_id: true
        }
      }
    end

    def check
      super

      order_by = @options[:order_by]
      raise 'invalid order by field' if order_by && order_by.to_s !~ /^[a-z_]+$/
    end

    def select
      select = []
      select << 'groups.id' if include?(:id)
      select << 'groups.tracking_id' if include?(:tracking_id)

      select
    end

    def from
      'groups'
    end

    def joins
      joins = []

      joins
    end

    def where
      where = []

      where
    end

    def order
      order = []

      field = @options[:order_by]
      if field
        order << "#{field} #{@options[:desc] ? 'DESC' : ''}"
      end

      order << ['groups.id']
      order
    end
  end
end
