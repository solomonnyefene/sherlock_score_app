namespace :permission do
  desc "TODO"
  task setup: :environment do
    subject_classes =["Account", "Activation", "Alert", "Connection", "ConnectionAuthorization", "EmailSignature", "Product", "Score", "Segment"]

    actions = [:manage, :create, :read, :update, :destroy, :show]

    subject_classes.each do |subject_class|
      actions.each do |action|
        UserPermission.find_or_create_by(subject_class: subject_class, action: action )
      end
    end
  end

end
