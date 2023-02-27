# == Schema Information
#
# Table name: scores
#
#  id                :bigint           not null, primary key
#  product_id        :bigint           not null
#  config            :json
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  name              :string(255)
#  lookback          :integer          not null
#  filter            :json
#  status            :string(255)      default("completed"), not null
#  status_message    :text(65535)
#  status_changed_at :datetime         not null
#  last_refreshed_at :datetime
#
FactoryBot.define do
  factory :score do
    product
    lookback { 7 } # 1, 7, or 30 days
    status { :completed }
    status_changed_at { Time.current }
    config do
      {
        event_weights: [
          {
            filter: {
              type: 'event',
              event: 'visited site'
            },
            weight: 1
          }
        ],
        lookback: 604_800_000
      }
    end
  end
end
