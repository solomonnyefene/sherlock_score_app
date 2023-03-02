# == Schema Information
#
# Table name: action_histories
#
#  id          :bigint           not null, primary key
#  alert_id    :bigint           not null
#  subject_ids :json
#  payload     :json
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#
class ActionHistory < ApplicationRecord
  belongs_to :alert
end
