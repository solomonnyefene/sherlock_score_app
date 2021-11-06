class RolesUserPermission < ApplicationRecord
    belongs_to :user_permissions
    belongs_to :role
    validates :role, uniqueness: {scope: :user_permission_id}
end
