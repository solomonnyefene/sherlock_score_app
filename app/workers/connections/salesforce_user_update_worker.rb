module Connections
  class SalesforceUserUpdateWorker
    include Sidekiq::Worker
    include Enrichment

    DEFAULT_LEVEL = :info

    sidekiq_options queue: "background"

    attr_reader :params

    def perform(params = {})
      @params = params.symbolize_keys

      return if email.nil?

      response = salesforce.contacts_by_email(email)

      if !response.success?
        return(
          logfmt(
            level: :error,
            msg: "Error fetching users by email",
            email: email,
            status: response.status,
            response: response.body.to_json
          )
        )
      elsif response.body["records"].empty?
        return(
          logfmt(
            level: :error,
            msg: "No contacts found matching this email",
            email: email,
            status: response.status,
            response: response.body.to_json
          )
        )
      end

      response.body["records"].each do |contact|
        response =
          salesforce.update_contact(
            contact["Id"],
            custom_attributes_for(params["score_name"], params, 40)
          )
        connection_history.upsert_successful_contacts if response.success?
        next if response.success?
        logfmt(
          level: :error,
          msg: "Unable to update Salesforce contact.",
          status: response.status,
          body: response.body.to_json,
          contact: contact.to_json
        )
        connection_history.upsert_failed_contacts
      end
    end

    private

      def connection_authorization_id
        @connection_authorization_id ||= @params[:connection_authorization_id]
      end
      def connection_history_id
        @connection_history_id ||= @params[:connection_history_id]
      end

      def email
        @email ||= @params[:email]
      end

      def connection_history
        @connection_history ||=
          ConnectionHistory.find(connection_history_id)
      end

      def connection_authorization
        @connection_authorization ||=
          ConnectionAuthorization.find(connection_authorization_id)
      end

      def salesforce
        connection_authorization.salesforce_api
      end

      def default_log_params
        { worker: self.class.name, params: @params.to_json }
      end

      def logfmt(level: DEFAULT_LEVEL, **pairs)
        messages =
          default_log_params.merge(pairs).map do |key, value|
            "#{key}=#{value.inspect}"
          end

        logger.send(level, messages.join(" "))
      end
  end
end
