module App
  class ScoresController < KmAuthenticatedController
    load_and_authorize_resource :product, only: :index
    load_resource :score

    def index
      @scores = @product.scores
      @product.query do |query|
        @scores.each do |score|
          query_attributes = {
            active: true,
            adoption_lookback: score.lookback,
            lookback: score.lookback,
            profile_id: score.id,
            profile_only: true,
            include: {
              "active_#{scope}": true,
              avg_activation_rate: true,
              avg_adoption_rate: true,
              avg_score: true,
              frequency: true,
            },
          }

          results = query.send("#{scope.to_s.singularize}_summary".to_sym, query_attributes).first

          score.actives = results["active_#{scope}"]
          score.average_activation_rate = results["avg_activation_rate"].to_f
          score.average_adoption_rate = results["avg_adoption_rate"].to_f
          score.average_score = results["avg_score"].round(2)
          score.frequency = results["frequency"]
        end
      end
    end

    def show
      authorize! :read, @score.product
    end


    def duplicate
      @score = Score.find(params[:score_id])
      @new_score= @score.duplicate
      if !@new_score.errors.full_messages.present?
        @new_score.reload
        Segment.create_defaults_for(@new_score)
        @new_score.enqueue
        # RefreshWorker.new.perform([@score.id])
        RefreshUserGroupsWorker.perform_async(@new_score.product_id, { refresh: true, delete_user_groups: true  })
      else
        render_error status: 400, messages: @new_score.errors.full_messages
      end
    end

    def create
      authorize! :create, @score.product

      if @score.save
        @score.reload
        Segment.create_defaults_for(@score)
        @score.enqueue
        # RefreshWorker.new.perform([@score.id])
        RefreshUserGroupsWorker.perform_async(@score.product_id, { refresh: true, delete_user_groups: true  })
      else
        render_error status: 400, messages: @score.errors.full_messages
      end
    end

    def update
      authorize! :update, @score.product

      if params[:default]
        current_user.default_score&.destroy
        current_user.create_default_score(score_id: @score.id)
      end

      if @score.update(update_params)
        RefreshWorker.perform_async([@score.id])
      else
        render_error status: 400, messages: @score.errors.full_messages
      end
    end

    def destroy
      authorize! :destroy, @score.product

      if @score.product.scores.count <= 1
        render_error status: 400, messages: ["You cannot destroy your only scoring profile"]
      elsif @score.destroy
        DeleteScoreWorker.perform_async(@score.id, @score.product_id)
      else
        render_error status: 400, messages: @score.errors.full_messages
      end
    end

    private

    def create_params
      params.permit(:product_id).merge(update_params)
    end

    def update_params
      {
        config: params[:config]&.permit! || @score&.config,
        filter: params[:filter]&.permit!,
        lookback: params[:lookback] || lookback_in_days,
        name: params[:name] || @score.name,
        status: :enqueued,
        status_changed_at: Time.current,
      }
    end

    def lookback_in_days
      return params[:config][:lookback].to_i / (24 * 60 * 60 * 1000) if params[:config] && params[:config][:lookback]
      return @score.lookback
    end

    def scope
      user_scope? ? :users : :groups
    end

    def user_scope?
      params[:scope]&.to_sym == :users
    end
  end
end
