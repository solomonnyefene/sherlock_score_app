module Refreshers
  class GroupScore < Refreshers::Score
    def self.refresh(score)
      return unless score

      ::Query::Connection.open(score.product.reporting_database) do |connection|
        connection.transaction { new(score, connection).refresh }
      end
    end

    def refresh
      @score.transaction do
        delete_stale_scores
        calculate_scores

        delete_stale_scores_over_time
        calculate_scores_over_time
      end
    end

    def scope
      'group'
    end
  end
end
