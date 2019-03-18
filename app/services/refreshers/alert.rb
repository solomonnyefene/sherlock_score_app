module Refreshers
  class Alert
    def initialize(alert, connection)
      @alert = alert
      @connection = connection
    end

    def refresh
      raise NotImplementedError
    end
  end
end
