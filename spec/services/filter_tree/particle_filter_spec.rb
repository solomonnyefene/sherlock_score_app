require 'rails_helper'

RSpec.xdescribe FilterTree::ParticleFilter do
  let(:type) { 'event' }

  it_behaves_like :particle_filters
end
