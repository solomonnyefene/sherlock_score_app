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
# Public: Keep a record of actions that have been triggered.
#
#         We don't have a good way of keeping a history of the actions
#         that have been triggered. This object can serve as that
#         record.
#
#         Currently we store a list of IDs that triggered the action as a
#         JSON column named `subject_ids` and the `payload` that we sent.
class ActionHistory < ApplicationRecord
  belongs_to :alert
end
