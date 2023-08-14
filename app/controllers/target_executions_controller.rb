class TargetExecutionsController < AuthenticatedController
  before_action :validate_update_params, only: :update

  # TODO Pagination and ordering
  def index
    ids = all_alerts.map { |a| a.id }
    per_page = 20
    @offset = 0

    if params[:page].present?
      @offset = (params[:page].to_i - 1) * per_page
    end

    @target_executions ||= current_product.query do |query|
      res = query.target_executions(
        alert_id: ids,
        status: params[:status],
        **sort_params,
        limit: per_page,
        offset: @offset
      ).all
      res.map { |r| TargetExecution.new(r) }
    end
  end

  def update
    # TODO Support detail updates
    authorize! :update, alert
    alert.product.query_connection do |connection|
      set = ["UPDATED_AT = ?"]
      args = [Time.now.to_i]

      if update_params[:status].present?
        set << "status = ?"
        args << update_params[:status]
      else
        set << "detail = JSON_MERGE_PATCH(detail, ?)"
        args << update_params[:detail].merge({
          content_ts: Time.now.to_i
        }).to_json
      end

      connection.query(%[
        UPDATE target_executions
        SET #{set.join(", ")}
        WHERE alert_id = ?
          AND target_id = ?
          AND refreshed_at = ?
          AND subject_id = ?
      ], *args, alert.id, alert.target.id, update_params[:refreshed_at], update_params[:subject_id])
    end

    if update_params[:status] == "scheduled"
      target = alert.product.query do |query|
        query.target_executions(
          alert_id: alert.id,
          target_id: alert.target.id,
          refreshed_at: update_params[:refreshed_at],
          subject_id: update_params[:subject_id]
        ).first.symbolize_keys
      end

      Targets::EmailSendWorker.perform_async(
        alert.id,
        JSON.parse(target[:detail])["message"],
        update_params[:refreshed_at]
      )
    else
      EmailDraftUpdateWorker.new.perform(
        alert.id,
        update_params[:refreshed_at],
        update_params[:subject_id]
      )
    end
  end

  private

    attr_accessor :target_executions, :alert, :subject_ids, :parent_subject_ids

    def query_params
      params
        .permit(:by, :limit, :offset, :order)
        .to_h
        .symbolize_keys
    end

    def sort_params
      @sort_params ||=
        SortParam.new(format: request.format, params: { by: "created_at, alert_id, target_id, subject_id" }.merge(query_params)).to_h
    end

    def validate_update_params
      return false unless [TargetExecution.SCHEDULED, TargetExecution.DELETED].include?(update_params[:status])
      return false unless update_params[:status].present? || update_params[:detail].present?
    end

    def update_params
      {
        id: params.require(:id),
        refreshed_at: params.require(:refreshed_at),
        subject_id: params.require(:subject_id),
        status: params[:status],
        detail: params[:detail]
      }
    end

    def target_executions
      @target_executions ||= alert.product.query do |query|
        res = query.target_executions(
          alert_id: alert.id,
          target_id: alert.target.id,
          status: params[:status]
        ).all

        res.map { |r| TargetExecution.new(r) }
      end
    end

    def target_execution_summary
      ids = all_alerts.map { |a| a.id }
      current_product.query do |query|
        query.target_execution_summary(alert_id: ids, status: params[:status]).first&.symbolize_keys
      end
    end
    helper_method :target_execution_summary

    def alert
      @alert ||= Alert.find(params[:id])
    end

    def all_alerts
      @alerts ||= current_product.alerts.select { |a| a.target.outreach? }
    end
end
