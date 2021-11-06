class UserPermission < ApplicationRecord
    validates :subject_class, uniqueness: {scope: :action}
end
