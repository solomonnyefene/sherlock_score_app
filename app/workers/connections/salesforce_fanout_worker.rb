module Connections
  class SalesforceFanoutWorker
    include Sidekiq::Worker
    include Enrichment

    def perform(result)
      result.symbolize_keys!
      @connection_history =
        ConnectionHistory.find(result[:connection_history_id])
      @connection_authorization =
        ConnectionAuthorization.find(result[:connection_authorization_id])
      return unless @connection_authorization

      @score = Score.find(result[:score_id])

      sync_fields(custom_attribute_types_for(@score.name, 40))

      result[:users].each do |user|
        Connections::SalesforceUserUpdateWorker.perform_async(
          update_params_for(user)
        )
      end

      result[:groups].each do |group|
        Connections::SalesforceAccountUpdateWorker.perform_async(
          update_params_for(group)
        )
      end
    end

    private

      def sync_fields(fields)
        # We need to create the necessary Salesforce fields
        api.create_fields(fields) do |response|
          unless response.success?
            Logging::ApiLogger.log(channel: "SalesforceFanoutWorker", direction: "up", payload: response.body.to_s, response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response: @score.id)
            raise "Failed to sync Salesforce fields for ##{
                  @connection_authorization.id
                }: #{response.body.to_json}"
          end
        end

        # Try to make the fields visible in all Salesforce profiles
        api.update_profile_field_visibility(fields.keys) do |response|
          if response.success?
            results =
              response.body["Envelope"]["Body"]["updateMetadataResponse"][
                "result"
              ]
            results.each do |result|
              if result["success"] == "false"
                # the user might not have access to all profiles..
                logger.warn(
                  "Failed to update Salesforce profile '#{
                  result['fullName']
                }' for ##{@connection_authorization.id}: #{result.to_json}"
                )
              end
            end
          else
            raise "Failed to update Salesforce profiles for ##{
                  @connection_authorization.id
                }: #{response.body.to_json}"
          end
        end
      end

      def update_params_for(record)
        record.merge(
          connection_authorization_id: @connection_authorization.id,
          connection_history_id: @connection_history.id,
          score_name: @score.name,
          product_id: @score.product_id,
          score_id: @score.id
        )
      end

      def api
        @connection_authorization.salesforce_api
      end
  end
end
