module Providers
  module Slack
    module Flows
      class Base

        attr_reader :payload, :api

        def initialize(payload: {}, credentials: nil)
          @payload = payload.deep_symbolize_keys
          @api = ::Providers::Slack::API.new(credentials || connection_authorization.credentials)

          ObjectSpace.define_finalizer(self, proc { db.close })
        end

        def self.parse_message_type(payload)
          return false if !payload['callback_id']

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

        def action_name
          payload[:actions][0][:name]
        end

        def action_value
          if payload[:actions][0][:type] === 'select'
            payload[:actions][0][:selected_options][0][:value]
          else
            payload[:actions][0][:value]
          end
        end

        def db
          @db ||= ReportingDB::Connection.new(db_name, product.timezone)
        end

        def db_name
          @db_name ||= product.reporting_database
        end

        def product
          @product ||= Product.find_by(id: score.product_id)
        end

        def lookback
          @lookback ||= score.lookback_in_days
        end

        def score_id
          return false if !payload[:callback_id]
          payload[:callback_id].split(':').second
        end

        def connection_authorization
          @connection_authorization ||= ConnectionAuthorization.where(product_id: score.product_id, integration: 'slack').first
        end

        def connection
          @connection ||= Connection.where(score_id: score.id, integration: 'slack').first
        end

        def score
          @score = Score.find(score_id)
        end

        def segments
          product.segments.where(score_id: score.id)
        end
      end
    end
  end
end
