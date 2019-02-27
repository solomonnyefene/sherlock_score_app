module Connections
  module Enrichment
    def custom_attributes_for(score_name, subject)
      score_name = titleize(score_name)

      {
        "Sherlock_#{score_name}_Segments" => subject['segments'].join(', '),
        "Sherlock_#{score_name}_Score" => percentage(subject['score']),
        "Sherlock_#{score_name}_LastActive" => subject['last_seen'].to_s,
        "Sherlock_#{score_name}_Activation" => percentage(subject['activation_rate']),
        "Sherlock_#{score_name}_Adoption_Recent" => percentage(subject['adoption_rate_recent']),
        "Sherlock_#{score_name}_Adoption_Ever" => percentage(subject['adoption_rate_overall'])
      }
    end

    private

    def titleize(score_name)
      score_name.titleize.gsub(/[[:space:]]+/, '')
    end

    def percentage(point)
      (point.to_f * 100).round(1)
    end
  end
end
