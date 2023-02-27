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
class RolesUserPermission < ApplicationRecord
    belongs_to :user_permissions
    belongs_to :role
    validates :role, uniqueness: {scope: :user_permission_id}
end
