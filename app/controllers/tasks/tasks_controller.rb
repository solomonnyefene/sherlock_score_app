module Tasks
  class TasksController < ApplicationController
    http_basic_authenticate_with :name => ENV['TASKS_AUTH_KEY'], :password => ''

    def refresh_scores
      RefreshAllScoresWorker.perform_async

      head :accepted
    end

    def refresh_user_groups
      RefreshAllUserGroupsWorker.perform_async

      head :accepted
    end
  end
end
