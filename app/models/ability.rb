

class Ability
  include CanCan::Ability

  def initialize(user)
   
     
    return false unless user
    account = Activation.first&.account || Alert.account || Connection.account || ConnectionAuthorization.account || EmailSignature.account || Product.account || Score.account || Segment.account
    puts "THIS IS USER #{user.inspect}"
    puts "THIS IS Account #{account}"
    user.permissions(account).each do |permission|
        puts "THIS IS BEING USED #{permission.action.to_sym} - #{permission.subject_class.constantize} "
        can permission.action.to_sym, permission.subject_class.constantize
    end

    # alias_action :create, :read, :update, :destroy, to: :crud

    # can :crud, Account do |account|
    #   account.users.find_by(id: user.id).present?
    # end

    # can :crud, Activation do |activation|
    #   can_crud?(user, activation.account)
    # end

    # can :crud, Alert do |alert|
    #   can_crud?(user, alert.account)
    # end

    # can :crud, Connection do |connection|
    #   can_crud?(user, connection.account)
    # end

    # can :crud, ConnectionAuthorization do |auth|
    #   can_crud?(user, auth.account)
    # end

    # can :crud, EmailSignature do |email_signature|
    #   user.accounts.first.users.include?(email_signature.user)
    # end

    # can :crud, Product do |product|
    #   can_crud?(user, product.account)
    # end

    # can :crud, Score do |score|
    #   can_crud?(user, score.account)
    # end

    # can :crud, Segment do |segment|
    #   can_crud?(user, segment.account)
    # end
  end

  private

  def can_crud?(user, account)
    users = account.users
    subscription = account.subscription
    # TODO 
    # subscription.in_good_standing? && users.find_by(id: user.id).present?
  end
end

