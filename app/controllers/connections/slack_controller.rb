module Connections
  class SlackController < ApplicationController
    skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

    def action
      if params['challenge']
        render plain: params['challenge'] and return
      end

      SlackResponseWorker.perform_async(
        params.to_unsafe_h,
        params['team_id']
      )

      head :ok
    end

    def load
      score_id = payload['callback_id'].split(':').second

      score = Score.find(score_id.to_i)
      segments = Segment.where(product_id: score.product_id).all
      options = segments.map do |segment|
        { text: segment.name, value: segment.id.to_s }
      end

      render json: { options: options }
    end

    private

    def event
      params['event'].to_unsafe_h
    end

    def payload
      Oj.load params['payload']
    end
  end
end
