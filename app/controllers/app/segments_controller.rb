module App
  class SegmentsController < KmAuthenticatedController
    load_resource :score, parent: true
    load_resource

    def index
      authorize! :read, @score

      @segments = @score.segments
    end

    def create
      authorize! :create, @segment

      if @segment.save
        RefreshSegmentWorker.new.perform(@segment.id)
      else
        render_error status: 400, messages: @segment.errors.full_messages
      end
    end

    def update
      authorize! :update, @segment
      if @segment.update(update_params)
        RefreshSegmentWorker.perform_async(@segment.id)
      else
        render_error status: 400, messages: @segment.errors.full_messages
      end
    end
    def reorder_segments
      @score.product.query do |query|
        @segments = @score.segments
        count = 1
        reordered = params[:order]
        reordered.each do |s|
          segment = @segments.select { |seg| seg[:id] == s[:id].to_i }[0]
          segment.update!(order_number: count)
          count += 1
        end
        @summary =
        Rails.cache.fetch(
          "#{@score.cache_key_with_version}/segments/account_summary",
          expires_in: 8.hours
        ) do
          query.group_summary(
            profile_id: @score.id,
            profile_only: true,
            include: {
              active_groups: true,
              total_groups: true
            }
          ).first&.symbolize_keys
        end
        @segments = @score.segments.where(default: false)
                          .where(scope: params[:scope])
                          .order(:order_number)
                          .enrich_with_reporting_db_segments(query.misc.segment_account_info(@score.id))
      end
    end

    def destroy
      authorize! :destroy, @segment

      if @segment.destroy
        # Kick off worker to remove segment from the reporting db
      else
        render_error status: 400, messages: @segment.errors.full_messages
      end
    end

    private

      def create_params
        update_params.merge(
          default: false,
          product_id: @score.product_id,
          score_id: @score.id,
          created_by_user_id: current_user.id,
        )
      end

      def update_params
        params.permit(:name, :scope).merge(
          filter_definition: params.require(:filter_definition).permit!,
          status: :enqueued,
          status_changed_at: Time.current,
        )
      end
  end
end
