module App
  class EmailPreviewsController < KmAuthenticatedController
    include Emails

    def create
      alert.activation = alert.score.activations.find_by(scope: alert.scope)
      if alert.invalid?
        render_error(status: 400, messages: alert.errors.full_messages) &&
          return
      end
      @email = formatter.format_messages(subjects).first
    end

    private

      def from
        if alert.target.detail["sender_id"] == "owner"
          "#{alert.scope.titleize} Owner"
        else
          @email[:from]
        end
      end
      helper_method :from

      def recipient_type
        recipient_types[alert.target.detail["recipient_id"]&.to_sym]
      end
      helper_method :recipient_type

      def recipient_types
        {
          activation_rate: "User with the highest activation",
          first_created: "First user who signed up",
          first_seen: "Last user who signed up",
          last_seen: "Last active user",
          score: "User with the highest score",
          custom: "User who matches custom conditions",
        }
      end
  end
end
