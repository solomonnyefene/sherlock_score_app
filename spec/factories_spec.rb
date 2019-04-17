require 'rails_helper'

FactoryBot.factories.each do |factory|
  next if factory.name == :alert # FIXME

  RSpec.describe "The #{factory.name} factory" do
    before { fixtures.event('visited site', id = 1) }

    it 'is valid' do
      expect(create(factory.name)).to be_valid
    end
  end
end
