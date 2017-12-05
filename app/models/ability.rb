class Ability
  include CanCan::Ability

  def initialize(user)
    return false unless user

    alias_action :create, :read, :update, :destroy, to: :crud

    can :crud, Score, product: {
      account: {
        accounts_users: {
          user_id: user.id
        }
      }
    }

    can [:read, :get_slack_channels], Product, account: {
      accounts_users: {
        user_id: user.id
      }
    }

    can :read, Account, accounts_users: {
      user_id: user.id
    }

    can [:crud, :get_slack_channels], Connection, product: {
      account: {
        accounts_users: {
          user_id: user.id
        }
      }
    }
  end
end
