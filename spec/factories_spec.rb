require 'rails_helper'

FactoryBot.factories.each do |factory|
  RSpec.describe "The #{factory.name} factory" do
    before { seed_event(id: 1, name: 'visited site') }

    it 'is valid' do
      expect(create(factory.name)).to be_valid
    end
  end
end
