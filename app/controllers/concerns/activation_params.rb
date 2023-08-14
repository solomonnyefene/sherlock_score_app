module ActivationParams
  extend ActiveSupport::Concern

  private

    def activation_params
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
          :active,
          :id,
          description: {},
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
