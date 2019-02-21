module Refreshers
  class GroupScore < Refreshers::Score
    def self.refresh(score)
      return unless score

      ::Query::Connection.open(score.product.reporting_database) do |connection|
        connection.transaction { new(score, connection).refresh }
      end
    end

    def scope
      'group'
    end
  end
end
