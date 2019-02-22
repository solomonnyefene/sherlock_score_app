module Connections
  module Enrichment
    def custom_attributes_for(scope, score_name, subject)
      score_name = score_name.titleize.gsub(/[[:space:]]+/, '')

      {
        "SherlockSegments_#{score_name}" => subject['segments'].join(', '),
        "SherlockScore_#{score_name}" => (subject['score'].to_f * 100).round(1),
        "Sherlock_#{score_name}_Activation" => (subject['activation_rate'].to_f * 100).round(1)
      }
    end
  end
end