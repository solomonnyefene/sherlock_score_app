# == Schema Information
#
# Table name: roles
#
#  id         :bigint           not null, primary key
#  name       :string(255)
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
class UserRole < ApplicationRecord
    self.validates :name, uniqueness: true
    has_and_belongs_to_many :user_permissions
    self.table_name = "roles"
    def self.setup
        AccountsUser.roles.each do |role|
            UserRole.create(name: role[0])
        end
    end

    def setup_permissions
        file = File.read("./files/role_permission.json")
        data_hash = JSON.parse(file)
        approved_permissions =  data_hash[self.name]
        puts "THIS IS APPROVED PERMISSIONS #{approved_permissions}"
        UserPermission.all.pluck(:subject_class).uniq.each do |subject_class|
            puts "THIS IS IT #{approved_permissions[subject_class]}"
            approved_permissions[subject_class]&.each do |action|
                puts "THIS IS ACTION #{subject_class} #{action}"
                permission = UserPermission.where(subject_class: subject_class, action: action).first
                if permission.present? && !self.user_permissions.exists?(permission.id)
                self.user_permissions <<  permission
                end
            end
        end
    
    end
    def self.setup_all_permissions
        UserRole.all.each do |role|
            role.setup_permissions
        end
    end


    def self.permissions
        UserRole.all.map do |role|
            [role.name, role.user_permissions.map do |perm|
                 "#{perm.subject_class.downcase}:#{perm.action.downcase}"
            end]
        end .to_h
    end
end
