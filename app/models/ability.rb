class Ability
  include CanCan::Ability

  def initialize(user)
    return false unless user

    alias_action :create, :read, :update, :destroy, to: :crud

    can :crud, Product, account: {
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

    can :crud, ConnectionConfig, score: {
      product: {
        account: {
          accounts_users: {
            user_id: user.id
          }
        }
      }
    }

    can :crud, Score, product: {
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
