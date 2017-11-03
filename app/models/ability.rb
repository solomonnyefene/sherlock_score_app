class Ability
  include CanCan::Ability

  def initialize(user)
    user ||= User.new # guest user (not logged in)

    alias_action :create, :read, :update, :destroy, to: :crud

    can :crud, Score, product: {
      account: {
        accounts_users: {
          user_id: user.id
        }
      }
    }
  end
end
