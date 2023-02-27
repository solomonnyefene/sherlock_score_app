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
class UserPermission < ApplicationRecord
    validates :subject_class, uniqueness: {scope: :action}
end
