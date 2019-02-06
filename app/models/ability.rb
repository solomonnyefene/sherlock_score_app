class Ability
  include CanCan::Ability

  def initialize(user)
    return false unless user

    alias_action :create, :read, :update, :destroy, to: :crud

    can :read, Account do |account|
      users = account.users
      subscription = account.subscription

      subscription.in_good_standing? && users.find_by(id: user.id).present?
    end

    can :crud, Account do |account|
      account.users.find_by(id: user.id).present?
    end

    can :crud, Product do |product|
      account = product.account
      users = account.users
      subscription = account.subscription

      subscription.in_good_standing? && users.find_by(id: user.id).present?
    end

    can :crud, ConnectionAuthorization do |auth|
      account = auth.account
      users = account.users
      subscription = account.subscription

      subscription.in_good_standing? && users.find_by(id: user.id).present?
    end

    can :crud, Segment do |segment|
      account = segment.account
      users = account.users
      subscription = account.subscription

      subscription.in_good_standing? && users.find_by(id: user.id).present?
    end

    can :crud, Activation do |activation|
      account = activation.account
      users = account.users
      subscription = account.subscription

      subscription.in_good_standing? && users.find_by(id: user.id).present?
    end

    can :crud, Score do |score|
      account = score.account
      users = account.users
      subscription = account.subscription

      subscription.in_good_standing? && users.find_by(id: user.id).present?
    end

    can :crud, Connection do |connection|
      account = connection.account
      users = account.users
      subscription = account.subscription

      subscription.in_good_standing? && users.find_by(id: user.id).present?
    end
  end
end
