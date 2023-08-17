module Connections
  module Enrichment
    def custom_attributes_for(score_name, subject, limit = nil)
      score_name = titleize(score_name, limit)

      {
        "Sherlock_#{score_name}_Segments" => subject["segments"].join(", ")[0, 254],
        "Sherlock_#{score_name}_Score" => percentage(subject["score"]),
        "Sherlock_#{score_name}_LastActive" => subject["last_seen"].to_s,
        "Sherlock_#{score_name}_Activation" =>
          percentage(subject["activation_rate"]),
        "Sherlock_#{score_name}_Adoption_Recent" =>
          percentage(subject["adoption_rate_recent"]),
        "Sherlock_#{score_name}_Adoption_Ever" =>
          percentage(subject["adoption_rate_overall"]),
        "Sherlock_#{score_name}_Frequency" => subject["frequency"].to_i,
        "Sherlock_#{score_name}_ActiveUsers" => subject["active_users"].to_i,
        "Sherlock_#{score_name}_TotalUsers" => subject["total_users"].to_i,
        "Sherlock_#{score_name}_MostEngagedUser" => subject["most_engaged_user_name"].to_s,
        # "Sherlock_#{score_name}_ActiveUserPercentage" => percentage(subject['active_user_percentage'])

      }
    end

    def custom_attribute_types_for(score_name, limit = nil)
      score_name = titleize(score_name, limit)

      {
        "Sherlock_#{score_name}_Segments" => String,
        "Sherlock_#{score_name}_Score" => Float,
        "Sherlock_#{score_name}_LastActive" => String,
        "Sherlock_#{score_name}_Activation" => Float,
        "Sherlock_#{score_name}_Adoption_Recent" => Float,
        "Sherlock_#{score_name}_Adoption_Ever" => Float,
        "Sherlock_#{score_name}_Frequency" => Float,
        "Sherlock_#{score_name}_ActiveUsers" => Float,
        "Sherlock_#{score_name}_TotalUsers" => Float,
        "Sherlock_#{score_name}_MostEngagedUser" => String,
        # "Sherlock_#{score_name}_ActiveUserPercentage" => Float
      }
    end

    private

      # Public: This is the number of characters required to append
      #         for the longest attribute name.
      #
      # Return Integer
      APPENDED_CHARACTER_COUNT = 26

      def titleize(score_name, limit)
        name = score_name.titleize.gsub(/[[:space:]]+/, "")
        return name unless limit
        name_range_end = limit - APPENDED_CHARACTER_COUNT
        name[0..name_range_end]
      end

      def percentage(point)
        (point.to_f * 100).round(1)
      end
  end
end
