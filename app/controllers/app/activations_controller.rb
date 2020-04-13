module App
  class ActivationsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true
    load_and_authorize_resource :activation, except: %i(index show)

    after_action :refresh_activation_segments, except: %i(index show)

    def index
      @activations = @score.activations
    end

    def show
      @activation = @score.activations.find_by(scope: params[:id])
    end

    def create
      if @activation.invalid?
        render_error(status: 400, messages: @activation.errors.full_messages)
      else
        @activation.save
      end
    end

    def update
      @activation.update(update_params)
    end

    def destroy
      @activation.destroy
    end

    private

    def refresh_activation_segments
      score.segments.with_activation_rate.each do |segment|
        RefreshSegmentWorker.perform_async(segment.id)
      end
    end

    def score
      @score || @activation&.score
    end

    def create_params
      update_params.merge(score_id: @score.id)
    end

    def update_params
      step_params = [
        :ambit,
        :comparison_mode,
        :comparison_string,
        :first_ever,
        :frequency_occurrence,
        :frequency_value,
        :negate,
        :score_id,
        :type,
        :with_property,
        date_range: {}
      ].concat(FilterTree::Filter::FILTERS.keys)

      params.permit(
        :scope,
        activation_steps_attributes: [
          :_destroy,
          :description,
          :id,
          filter: step_params
        ],
        intro: {},
        steps: step_params
      ).tap do |permitted|
        permitted[:intro] &&
          permitted[:intro][:blocks].each do |block|
            block[:inlineStyleRanges] = [] if block[:inlineStyleRanges].first == ""
          end
      end
    end
  end
end
