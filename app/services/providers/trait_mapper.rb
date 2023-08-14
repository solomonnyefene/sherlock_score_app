module Providers
  class TraitMapper
    class << self
      def traits_for_score(score_name, prefix: false)
        prefix = ["Sherlock", score_name.titleize.gsub(/[[:space:]]+/, "")].join("_")
        [
          {
            scope: :all,
            display_name: "Engagement Score",
            name: "Score",
            type: :number,
            value: ->(record) { percentage(value_from_record(:score, record)) },
          },
          {
            scope: :all,
            display_name: "Score Change",
            name: "Score_Change",
            type: :number,
            value: lambda do |record|
              value_from_record(:score_change, record).to_f.round(1)
            end,
          },
          {
            scope: :all,
            display_name: "Activation Rate",
            name: "Activation",
            type: :number,
            value: lambda do |record|
              percentage(value_from_record(:activation_rate, record))
            end,
          },
          {
            scope: :all,
            display_name: "Adoption % - Recent",
            name: "Adoption_Recent",
            type: :number,
            value: lambda do |record|
              percentage(value_from_record(:adoption_rate_recent, record))
            end,
          },
          {
            scope: :all,
            display_name: "Adoption % - All-time",
            name: "Adoption_Ever",
            type: :number,
            value: lambda do |record|
              percentage(value_from_record(:adoption_rate_overall, record))
            end,
          },
          {
            scope: :all,
            display_name: "Last Active",
            name: "LastActive",
            type: :string,
            value: lambda do |record|
              value_from_record(:last_seen, record).to_s
            end,
          },
          {
            scope: :all,
            display_name: "Segments",
            name: "Segments",
            type: :string,
            value: lambda do |record|
              value_from_record(:segments, record).try(:join, ", ")
            end,
          },
          {
            scope: :all,
            display_name: "Profile URL",
            name: "ProfileURL",
            type: :string,
            value: ->(record) { value_from_record(:url, record).to_s },
          },
          {
            scope: :company,
            display_name: "Frequency",
            name: "Frequency",
            type: :number,
            value: lambda do |record|
              value_from_record(:frequency, record).to_f
            end,
          },
          {
            scope: :company,
            display_name: "Active Users",
            name: "Active_Users",
            type: :number,
            value: lambda do |record|
              value_from_record(:active_users, record).to_f
            end,
          },
          {
            scope: :company,
            display_name: "Total Users",
            name: "Total_Users",
            type: :number,
            value: lambda do |record|
              value_from_record(:total_users, record).to_f
            end,
          },
          {
            scope: :company,
            display_name: "Active User Percentage",
            name: "Active_User_Percentage",
            type: :number,
            value: lambda do |record|
              percentage(value_from_record(:active_user_percentage, record))
            end,
          },
        ].map do |trait|
          trait[:display_name] = "#{trait[:display_name]} (#{score_name})"
          if prefix
            trait[:display_name].prepend("Sherlock ")
          end
          trait[:name] = [prefix.downcase.gsub(/[^a-z0-9_]+/, ""), trait[:name]].join("_")
          trait
        end
      end

      private

        def percentage(value)
          (value.to_f * 100).round(1)
        end

        def value_from_record(key, record)
          record.symbolize_keys[key]
        end
    end
  end
end
