module Providers
  module Slack
    module Messages
      class Base < ::Providers::Slack::Base

        attr_reader :payload
        attr_reader :slack

        def initialize(payload: {}, credentials: nil)
          @payload = payload.deep_symbolize_keys

          super(credentials || connection.credentials)
        end

        def self.parse_message_type(payload)
          payload['callback_id'].split(':').first
        end

        private

        def response_url
          payload[:response_url]
        end

        def channel_id
          payload[:channel][:id]
        end

        def user_id
          payload[:user][:id]
        end

        def message_ts
          payload[:message_ts]
        end

        def action
          payload[:actions][0][:value]
        end

        def db
          @db ||= ReportingDB::Connection.new(product.reporting_database)
        end

        def db_name
          product.reporting_database
        end

        def threshold
          @threshold ||= db.query(%[
            SELECT threshold
            FROM #{db_name}.score_thresholds
            WHERE score_thresholds.duration = ?;
          ].squish, lookback).as_json.first['threshold']
        end

        def product
          @product ||= Product.find(score.product_id)
        end

        def lookback
          @lookback ||= score.lookback_in_days
        end

        def score_id
          payload[:callback_id].split(':').second
        end

        def connection
          @connection ||= Connection.where(product_id: score.product_id, provider: 'slack').first
        end

        def connection_config
          @connection_config ||= ConnectionConfig.where(score_id: score.id, connection_id: connection.id).first
        end

        def score
          @score = Score.find(score_id)
        end

      end
    end
  end
end
