FactoryBot.define do
  factory :score_user_permission do
    score_id { 1 }
    user_id { 1 }
    no_access { false }
    view { false }
    view_edit { false }
  end
end
