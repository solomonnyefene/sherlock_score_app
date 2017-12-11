class Ability
  include CanCan::Ability

  def initialize(user)
    return false unless user

    alias_action :create, :read, :update, :destroy, to: :crud

    can :crud, Score do |score|
      AccountsUser.find_by(
        account_id: score.product.account.id,
        user_id: user.id
      ).present?
    end

    can :read, Product, account: {
      accounts_users: {
        user_id: user.id
      }
    }

    can :read, Account, accounts_users: {
      user_id: user.id
    }

    can :crud, Connection, product: {
      account: {
        accounts_users: {
          user_id: user.id
        }
      }
    }

    can :crud, MonitoredSegment, product: {
      account: {
        accounts_users: {
          user_id: user.id
        }
      }
    }
  end
end
