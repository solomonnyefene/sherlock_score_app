module Internal
  class TasksController < ApplicationController
    def refresh_scores
      run_task 'scores:refresh'
    end

    private

    def run_task(name)
      Rake::Task[name].invoke

      head :accepted
    end
  end
end
