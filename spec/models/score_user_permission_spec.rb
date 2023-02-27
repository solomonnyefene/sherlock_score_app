# == Schema Information
#
# Table name: score_user_permissions
#
#  id                :bigint           not null, primary key
#  score_id          :integer
#  user_id           :integer
#  no_access         :boolean          default(FALSE)
#  view_profile      :boolean          default(FALSE)
#  view_edit_profile :boolean          default(TRUE)
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#
require 'rails_helper'

RSpec.describe ScoreUserPermission, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
