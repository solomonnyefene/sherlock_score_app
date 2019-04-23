module Tasks
  class TasksController < ApplicationController
    http_basic_authenticate_with :name => ENV.fetch('TASKS_AUTH_KEY', SecureRandom.hex), :password => ''

    def refresh_scores
      perform_async RefreshAllScoresWorker
    end

    def refresh_connections
      perform_async RefreshAllConnectionsWorker
    end

    def refresh_user_groups
      perform_async RefreshAllUserGroupsWorker
    end

    def refresh_alerts
      perform_async RefreshAllAlertsWorker
    end

    def received_data
      perform_async Tracking::ReceivedDataWorker
    end

    def trial_expired
      perform_async Tracking::TrialExpiredWorker
    end

    def group_traits
      perform_async Tracking::GroupTraitsWorker
    end

    private

    def perform_async(worker)
      worker.perform_async

      head :accepted
    end
  end
end
