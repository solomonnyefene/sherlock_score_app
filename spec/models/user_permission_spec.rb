# == Schema Information
#
# Table name: user_permissions
#
#  id            :bigint           not null, primary key
#  subject_class :string(255)
#  action        :string(255)
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#
require 'rails_helper'

RSpec.describe UserPermission, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
