namespace :migrate do
  desc "Migrate Activations to use ActivationSteps"
  task activation_steps: :environment do
    Activation.all.each do |activation|
      activation.steps.each do |step|
        activation.activation_steps.create!(filter: step)
      end
    end
  end
end
