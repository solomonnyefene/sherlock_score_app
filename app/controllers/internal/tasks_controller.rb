module Internal
  class TasksController < ApplicationController
    http_basic_authenticate_with :name => ENV['INTERNAL_AUTH_KEY'], :password => ''

    def refresh_scores
      run_task 'scores:refresh'
    end

    def refresh_groups
      run_task 'user_groups:refresh'
    end

    private

    def run_task(name)
      Rake::Task[name].invoke

      head :accepted
    end
  end
end
