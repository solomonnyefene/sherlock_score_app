module Connections
  # Public: Sync all data to the Hubspot integration
  #
  #         We want to ensure that Hubspot gets all the data associated
  #         with an account and intend to run this when the integration
  #         is first enabled.
  class FullSyncWorker < RefreshWorker
    include Sidekiq::Worker

    private

    def changes_only
      @integration != :hubspot
    end
  end
end
