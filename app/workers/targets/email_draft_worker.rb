module Targets
  # Public: Manage the process of sending a message as an email.
  #
  #         We send via a customer's Gmail account.
  class EmailDraftWorker
    include Sidekiq::Worker

    sidekiq_options queue: :alert, lock: :until_executed

    # Public: Send the message as an email
    #
    # alert_id - A String of the ID of the Alert that triggered the message.
    # message  - A Hash containing the data representing the email fields.
    #
    # Returns nil
    def perform(alert_id, message, refreshed_at, subject_id)
      self.alert = Alert.find(alert_id)
      self.target = alert.target
      self.message = message.symbolize_keys
      self.refreshed_at = refreshed_at

      update_target_execution
    end

    def self.execution_status
      return TargetExecution.ACTION_REQUIRED
    end

    private

      attr_accessor :alert, :message, :target, :refreshed_at

      def update_target_execution
        # NOTE Both are the content template and message are saved because
        # (a) The front-end editor prefers the raw content template. Passing it the HTML
        #     results in unexpected rendering (e.g.; dropped line breaks)
        # (b) Rendering the message onload adds up in both wall-clock and CPU time.
        #
        # Everytime we update the content, we should also update the compiled message.
        # There are no guardrails in place to ensure this now but we may want to
        # compare checksums of the template and message in the future.
        # TODO Compare the
        detail = {
          content: alert.target.detail["content"],
          content_ts: refreshed_at,
          message: message.except(:parent_subject_id, :subject_id),
          message_ts: refreshed_at
        }
        alert.product.query_connection do |connection|
          connection.query(%[
          UPDATE target_executions
          SET detail = JSON_MERGE_PATCH(IFNULL(detail, '{}'), ?)
          WHERE alert_id = ?
            AND target_id = ?
            AND subject_id = ?
        ], detail.to_json, alert.id, target.id, message[:subject_id])
        end
      end

      def user
        @user ||= User.find_by(email: message[:from])
      end
  end
end
