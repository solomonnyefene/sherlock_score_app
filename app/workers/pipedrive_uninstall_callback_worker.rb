# PipedriveUninstallCallbackWorker handles an uninstall callback request that was sent from Pipedrive
# after a user uninstalled the Sherlock app from within Pipedrive.
# https://pipedrive.readme.io/docs/app-uninstallation#section-uninstall-callback
#
class PipedriveUninstallCallbackWorker
  include Sidekiq::Worker

  # NOTE we don't retry as the failure is likely a 404 and 401.
  sidekiq_options retry: 0

  def perform(params)
    self.params = params.symbolize_keys

    authenticate

    log("destroying pipedrive connection - pipedrive_company_id=#{params[:company_id]} pipedrive_user_id=#{params[:user_id]} uninstall_timestamp=#{params[:timestamp]} connection_authorization_id=#{authorization.id}")
    authorization.destroy
  end

  private

    attr_accessor :params

    def authenticate
      if params[:authorization] != Base64.strict_encode64("#{ENV["PIPEDRIVE_CLIENT_ID"]}:#{ENV["PIPEDRIVE_CLIENT_SECRET"]}")
        raise "unauthorized"
      end
    end

    def authorization
      if params[:company_id].present?
        @authorization ||= ConnectionAuthorization.for_pipedrive_company_id(params[:company_id].to_i).first
      end
    end

    def log(message, level = :info)
      logger.send(level, "#{self.class.name}: #{message}")
    end
end
