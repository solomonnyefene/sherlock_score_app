require 'rails_helper'

RSpec.describe Score do
  before { fixtures.event('visited site') }
  it_behaves_like :asynchronously_updatable_resources

  describe 'associations' do
    it { expect(subject).to belong_to :product }
    it { expect(subject).to have_many :segments }
    it { expect(subject).to have_many :connections }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :product }
    it { expect(subject).to validate_inclusion_of(:lookback).in_array([1, 7, 30]).with_message('must be one of 1, 7, 30') }
  end
end
