# PipedriveDisconnectWorker handles the business logic when a user disconnects a Pipedrive integration.
# Pipedrive requires that we revoke an access token by sending a request to their OAuth servers.
# NOTE We do not delete custom fields as
# (a) it's not outlined as requirement from Pipedrive
# (b) they're not deleted when Sherlock is uninstalled from the vendor side
# (c) other Sherlock Pipedrive integrations could share the same field, in the case that a user has auth'd the same
#     Pipedrive account to multiple Sherlock accounts.
#
class PipedriveDisconnectWorker
  include Sidekiq::Worker

  def perform(refresh_token)
    self.refresh_token = refresh_token

    client.revoke_token
  end

  private

    attr_accessor :refresh_token

    def client
      @client ||= Providers::Pipedrive::Client.new(
        refresh_token: refresh_token
      )
    end

    def log(message, level = :info)
      logger.send(level, "#{self.class.name}: #{message}")
    end
end
