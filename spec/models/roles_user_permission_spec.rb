# == Schema Information
#
# Table name: roles_user_permissions
#
#  id                 :bigint           not null, primary key
#  role               :string(255)
#  user_permission_id :integer
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  user_role_id       :integer
#
require 'rails_helper'

RSpec.describe RolesUserPermission, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
