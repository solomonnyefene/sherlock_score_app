module App
  class ActivationsController < KmAuthenticatedController
    include ActivationParams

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
      @activation.update(activation_params)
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
        activation_params.merge(score_id: @score.id)
      end
  end
end
