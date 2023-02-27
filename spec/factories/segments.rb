# == Schema Information
#
# Table name: segments
#
#  id                 :bigint           not null, primary key
#  product_id         :bigint
#  created_by_user_id :integer
#  name               :string(255)
#  filter_definition  :json
#  default_segment_id :integer
#  score_id           :integer          not null
#  scope              :string(255)      default("user"), not null
#  default            :boolean          default(FALSE), not null
#  status             :string(255)      default("completed"), not null
#  status_message     :text(65535)
#  status_changed_at  :datetime         not null
#  created_at         :datetime         not null
#  refreshed_at       :datetime
#  order_number       :integer          default(0)
#
FactoryBot.define do
  factory :segment do
    product
    score
    created_by_user { create(:user) }
    name { 'My Custom Segment' }
    status_changed_at { Time.current }
    filter_definition do
      {
        type: 'and',
        operands: [
          {
            type: 'event',
            event: 1
          }
        ]
      }
    end
  end
end
