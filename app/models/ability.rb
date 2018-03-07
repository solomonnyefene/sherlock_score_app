class Ability
  include CanCan::Ability

  def initialize(user)
    return false unless user

    alias_action :create, :read, :update, :destroy, to: :crud

    can :read, Account do |account|
      users = account.users
      subscription = account.subscription

      !subscription.paywalled? && users.find_by(id: user.id).present?
    end

    can :crud, Product do |product|
      account = product.account
      users = account.users
      subscription = account.subscription

      !subscription.paywalled? && users.find_by(id: user.id).present?
    end

    can :crud, ConnectionAuthorization do |auth|
      account = auth.product.account
      users = account.users
      subscription = account.subscription

      !subscription.paywalled? && users.find_by(id: user.id).present?
    end

    can :crud, Score do |score|
      account = score.product.account
      users = account.users
      subscription = account.subscription

      !subscription.paywalled? && users.find_by(id: user.id).present?
    end

    can :crud, Connection do |connection|
      account = connection.score.product.account
      users = account.users
      subscription = account.subscription

      !subscription.paywalled? && users.find_by(id: user.id).present?
    end

    can :crud, Segment do |segment|
      account = segment.product.account
      users = account.users
      subscription = account.subscription

      !subscription.paywalled? && users.find_by(id: user.id).present?
    end

    can :crud, MonitoredSegment do |monitored_segment|
      account = monitored_segment.product.account
      users = account.users
      subscription = account.subscription

      !subscription.paywalled? && users.find_by(id: user.id).present?
    end
  end
end
