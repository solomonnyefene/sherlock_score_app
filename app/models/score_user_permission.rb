class ScoreUserPermission < ApplicationRecord
    belongs_to :score
    belongs_to :user
    def self.populate_for_users
        User.all.each do |user|
            user.accounts.each do |account|
                account.products.each do |product|
                    product.scores.each do |score|
                        next if user.score_permissions.where(score: score).present?
                        permission = user.score_permissions.create(no_access: false, view_profile: false, view_edit_profile: true, score: score )
                    end
                end
            end
        end
    end
end 
