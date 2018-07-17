require 'rails_helper'

RSpec.describe Score do
  describe 'associations' do
    it { expect(subject).to belong_to :product }
    it { expect(subject).to have_many :segments }
    it { expect(subject).to have_many :connections }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :product }
  end
end
