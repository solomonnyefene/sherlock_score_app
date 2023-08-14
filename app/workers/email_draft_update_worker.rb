  class EmailDraftUpdateWorker
    include Sidekiq::Worker

    sidekiq_options queue: :alert, lock: :until_executed,  lock_ttl: 2.hours

    # Public: Send the message as an email
    #
    # alert_id - A String of the ID of the Alert that triggered the message.
    # message  - A Hash containing the data representing the email fields.
    #
    # Returns nil
    def perform(alert_id, refreshed_at, subject_id)
      self.alert = Alert.find(alert_id)
      self.target = alert.target
      self.subject_id = subject_id

      alert.product.query do |query|
        res = query.target_executions(
          alert_id: alert_id,
          refreshed_at: refreshed_at,
          subject_id: subject_id,
        ).first
        raise "target execution not found" unless res.present?

        self.target_execution = TargetExecution.new(res)
      end

      update_target_execution
    end

    private

      attr_accessor :alert, :subject_id, :target, :refreshed_at, :target_execution
      attr_reader :sender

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
        now = Time.now.to_i
        detail = {
          message_ts: target_execution.detail["content_ts"],
          message: {
            body: content
          }
        }
        alert.product.query_connection do |connection|
          connection.query(%[
          UPDATE target_executions
          SET detail = JSON_MERGE_PATCH(IFNULL(detail, '{}'), ?)
          WHERE alert_id = ?
            AND target_id = ?
            AND subject_id = ?
        ], detail.to_json, alert.id, target.id, subject_id)
        end
      end

      def activation_html
        @activation_html ||= ActivationHtml.new(alert.activation).call
      end

      def content
        merged_params = { activation: activation_html }.merge(
          params(alert.scope, target_execution.parent_subject_id),
          params("user", target_execution.subject_id)
        )

        WysiwygFormatter.new(
          target_execution.detail["content"],
          merged_params
        ).to_html
        &.concat("<br /><br />")
        &.concat(%(<div>#{signature}</div>))
      end

      def email_subject
        target_execution.detail["subject"]
      end

      def params(scope, id)
        alert.product.query do |query|
          traits = query.traits(
            id: id, include: { name: true, value: true }, scope: scope
          ).all

          traits.each_with_object({}) do |trait, hash|
            trait.symbolize_keys!
            hash["#{scope}.#{trait[:name]}"] = trait[:value]
          end
        end
      end

      def sender=(owner_email)
        @sender =
          begin
            if sender_id == "owner"
              options =
                if owner_email
                  { email: owner_email }
                else
                  { id: alert.target.detail["sender_fallback_id"] }
                end

              User.find_by(options)
            else
              User.find(sender_id)
            end
          end
      end

      def sender_id
        target.detail["sender_id"]
      end

      def signature
        return "" unless sender&.email_signature
        @signature ||=
          WysiwygFormatter.new(sender.email_signature.content).to_html
      end
  end
