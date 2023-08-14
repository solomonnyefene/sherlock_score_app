module Connections
  class SalesforceAccountUpdateWorker
    include Sidekiq::Worker
    include Enrichment

    DEFAULT_LEVEL = :info
    UNIFY_PRODUCT_ID = 1200

    sidekiq_options queue: "background"

    attr_reader :params

    def perform(params = {})
      @params = params.symbolize_keys

      logfmt(msg: "Fetching accounts by group ID from Salesforce…")
      if product_id.to_i == UNIFY_PRODUCT_ID
        response = salesforce.accounts_by_custom_attribute(tracking_id, "Organisation_Id__c")
      else
        response = salesforce.accounts_by_group_id(tracking_id)
      end

      if !response.success?

        Logging::ApiLogger.log(channel: "salesforce", direction: "down", payload: params["score_name"] + " " + tracking_id.to_s + " " + response.body.to_s, response_code: response.status.to_s, account_id: nil, score_id: params["score_id"],  response: response.body.to_s)

        return(
          logfmt(
            level: :error,
            msg: "Error fetching accounts by group ID",
            tracking_id: tracking_id,
            status: response.status,
            response: response.body.to_json
          )
        )

      elsif response.body["records"].empty?

        Logging::ApiLogger.log(channel: "salesforce", direction: "down", payload: response.body.to_s, response_code: params["score_name"] + " " + response.status.to_s, account_id: nil, score_id: params["score_id"], response: "No accounts found matching this group ID #{tracking_id}")

        return(
          logfmt(
            level: :error,
            msg: "No accounts found matching this group ID",
            tracking_id: tracking_id,
            status: response.status,
            response: response.body.to_json
          )
        )

      end

      response.body["records"].each do |account|
        logfmt(msg: "Updating account…", account: account.to_json)

        response =
          salesforce.update_account(
            account["Id"],
            custom_attributes_for(params["score_name"], params, 40)
          )
        Logging::ApiLogger.log(channel: "salesforce", direction: "up", payload: params["score_name"] + " " + response.body.to_s, response_code: response.status.to_s, account_id: nil, score_id: params["score_id"], response: response.body.to_s)
        connection_history.upsert_successful_accounts if response.success?
        next if response.success?
        logfmt(
          level: :error,
          msg: "Unable to update Salesforce account.",
          status: response.status,
          body: response.body.to_json,
          account: account.to_json
        )
        connection_history.upsert_failed_accounts
      end
    end

    private

      def connection_authorization_id
        @connection_authorization_id ||= @params[:connection_authorization_id]
      end

      def connection_history_id
        @connection_history_id ||= @params[:connection_history_id]
      end
      def tracking_id
        @tracking_id ||= @params[:tracking_id]
      end

      def product_id
        @product_id ||= @params[:product_id]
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
