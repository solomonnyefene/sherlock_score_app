module Tracking
  class GroupTraitsWorker
    include Sidekiq::Worker

    sidekiq_options queue: 'background'

    def perform
      raise NotImplementedError
    end
  end
end
