module Alerts
  class DeliveryManager
    def initialize(alert, connection)
      @alert = alert
      @connection = connection
    end

    def deliver
      raise NotImplementedError
    end
  end
end