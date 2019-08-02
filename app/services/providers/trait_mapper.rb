module Providers
  class TraitMapper
    class << self
      def traits_for_score(score_name)
        prefix = ['Sherlock', score_name.titleize.gsub(/[[:space:]]+/, '')].join('_')
        [
          {
            name: 'Score',
            value: ->(record) { percentage(value_from_record(:score, record)) }
          },
          {
            name: 'Activation',
            value: lambda do |record|
              percentage(value_from_record(:activation_rate, record))
            end
          },
          {
            name: 'Adoption_Recent',
            value: lambda do |record|
              percentage(value_from_record(:adoption_rate_recent, record))
            end
          }
        ].map do |trait|
          trait[:name] = [prefix, trait[:name]].join('_')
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
