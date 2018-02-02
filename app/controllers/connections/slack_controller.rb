module Connections
  class SlackController < ApplicationController
    skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

    def action
      SlackResponseWorker.perform_async Oj.load(payload)
      head :ok
    end

    def load
      puts request.body
      render json: {}
    end

    private

    def payload
      params['payload']
    end
  end
end
