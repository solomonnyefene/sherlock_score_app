# == Schema Information
#
# Table name: api_logs
#
#  id            :bigint           not null, primary key
#  channel       :string(255)
#  payload       :text(65535)
#  score_id      :integer
#  account_id    :integer
#  direction     :string(255)
#  response_code :text(65535)
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  response      :text(65535)
#
class ApiLog < ApplicationRecord
end
