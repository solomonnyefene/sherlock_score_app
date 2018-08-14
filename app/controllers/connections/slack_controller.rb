module Connections
  class SlackController < ApplicationController
    skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

    def action
      if params['challenge']
        Rails.logger.info('SlackController#action respond to challenge')
        render plain: params['challenge'] and return
      end

      SlackResponseWorker.perform_async(
        params.to_unsafe_h,
        params['team_id']
      )
      Rails.logger.info("SlackController#action queue response worker #{params.to_unsafe_h}")

      head :ok
    end

    def load
      Rails.logger.info("SlackController#load find score")
      score_id = payload['callback_id'].split(':').second

      score = Score.find(score_id.to_i)

      Rails.logger.info("SlackController#load find segment")
      segments = Segment.where(product_id: score.product_id).all
      options = segments.map do |segment|
        { text: segment.name, value: segment.id.to_s }
      end

      Rails.logger.info("SlackController#load #{options}")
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
