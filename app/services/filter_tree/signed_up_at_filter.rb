module FilterTree
  class SignedUpAtFilter < FilterTree::Filter
    attr_reader :db, :type

    validates :type, format: { with: /\Asigned_up_at\z/ }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)
    end

    def to_sql
      meth = "#{scope}_sql"
      send(meth)
    end

    def account_sql
      %[
        SELECT id as group_id
        FROM groups
        WHERE #{where_sql}
      ].squish
    end

    def user_sql
      %[
        SELECT id as user_id
        FROM users
        WHERE #{where_sql}
      ].squish
    end

    private

    def where_sql
      return '1=1' if date_range.nil?

      date_range.to_timestamp_sql
    end

    def score
      @score ||= Score.find(score_id)
    end
  end
end
