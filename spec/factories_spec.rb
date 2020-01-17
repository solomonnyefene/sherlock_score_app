require 'rails_helper'

FactoryBot.factories.each do |factory|
  next if %i[alert target].include?(factory.name)

  RSpec.describe "The #{factory.name} factory" do
    before { fixtures.event('visited site', id = 1) }

    it 'is valid' do
      expect(create(factory.name)).to be_valid
    end
  end
end
