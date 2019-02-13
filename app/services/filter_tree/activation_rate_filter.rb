module FilterTree
  class ActivationRateFilter < FilterTree::ComparisonFilter
    attr_reader :score_id

    validates :score_id, presence: true, numericality: { only_integer: true }

    def initialize(**attrs)
      convert_kwargs_to_camel_case!(attrs)
      super(attrs)

      @score_id = attrs[:scoreId]
    end

    def to_h
      super.merge(scoreId: score_id).compact.with_indifferent_access
    end

    def build_query
      user_segment? ? user_sql : account_sql
    end

    def account_sql
      query = ::Query::Groups.new(**query_params)

      @args = query.args

      %(
        SELECT id AS group_id
        FROM (#{query.sql}) group_list
        WHERE (activation_rate * 100) #{comparison_sql || '> 0'}
      )
    end

    def user_sql
      query = ::Query::Users.new(**query_params)

      @args = query.args

      %(
        SELECT id AS user_id
        FROM (#{query.sql}) user_list
        WHERE (activation_rate * 100) #{comparison_sql || '> 0'}
      )
    end

    private

    def query_params
      {
        profile_id: score_id,
        respect_blacklist: false,
        implicit_sort: false,
        activation_factory: ActivationFactory.new(score),
        include: { id: true, activation_rate: true }
      }
    end

    def score
      Score.find_by(id: score_id)
    end
  end
end
