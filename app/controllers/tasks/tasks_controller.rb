module Tasks
  class TasksController < ApplicationController
    http_basic_authenticate_with :name => ENV.fetch('TASKS_AUTH_KEY', SecureRandom.hex), :password => ''

    def refresh_scores
      RefreshAllScoresWorker.perform_async

      head :accepted
    end

    def refresh_connections
      RefreshAllConnectionsWorker.perform_async

      head :accepted
    end

    def refresh_user_groups
      RefreshAllUserGroupsWorker.perform_async

      head :accepted
    end

    def refresh_alerts
      RefreshAllAlertsWorker.perform_async

      head :accepted
    end

    def received_data
      ReceivedDataWorker.perform_async

      head :accepted
    end

    def trial_expired
      TrialExpiredWorker.perform_async

      head :accepted
    end
  end
end
