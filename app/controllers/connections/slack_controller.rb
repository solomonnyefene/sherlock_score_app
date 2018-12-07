module Connections
  class SlackController < ApplicationController
    skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

    after_action :track_slash_commands, only: :action

    def action
      render plain: params[:challenge] if params[:challenge]

      SlackbotWorker.perform_async(slackbot_params)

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

    def track_slash_commands
      message = Slackbot::IncomingMessage::Base.from_message(slackbot_params)

      if message.valid? && message.command?
        batched_events = product&.account&.users.to_a.map do |user|
          {
            type: 'track',
            userId: user.email,
            event: 'Ran Slack Command'
          }
        end
      end
    end

    def segmentio
      @segmentio ||= Providers::Segment.new(ENV['SEGMENT_WRITE_KEY'])
    end

    def slackbot_params
      @slackbot_params ||= params.permit(
        :team_id, :response_url, :payload, :command, :text, :callback_id
      ).merge(
        event: params[:event]&.permit! || {}
      ).to_h
    end

    def payload
      Oj.load params['payload']
    end
  end
end
