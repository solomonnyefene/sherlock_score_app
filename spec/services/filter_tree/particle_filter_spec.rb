require 'rails_helper'

RSpec.describe FilterTree::ParticleFilter do
  let(:type) { 'event' }

  it_behaves_like :particle_filters
end
