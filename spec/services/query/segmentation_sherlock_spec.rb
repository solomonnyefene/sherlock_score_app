require 'rails_helper'

RSpec.describe Query::SegmentationSherlock do
  let!(:group) do
    fixtures
      .group('test')
      .calculations(score.id, score: 1)
  end
  let!(:user) do
    fixtures
      .user('1')
      .calculations(score.id, score: 0.5)
      .group(group)
      .profiles(score.id)
  end
  let(:default_params) do
    {
      profile_id: score.id,
      scope: :group,
      type: type
    }
  end
  let(:score) { create :score }
  let(:type) { :score }

  subject do
    factory.segmentation_sherlock(params).first
  end

  describe 'without a profile ID' do
    let(:params) { default_params.except(:profile_id) }

    it 'raises an error' do
      expect { subject }.to raise_error('missing profile ID')
    end
  end

  describe 'without a scope' do
    let(:params) { default_params.except(:scope) }

    it 'raises an error' do
      expect { subject }.to raise_error('missing scope')
    end
  end

  describe 'with an invalid scope' do
    let(:params) { default_params.merge(scope: :test) }

    it 'raises an error' do
      expect { subject }.to raise_error('invalid scope: test')
    end
  end

  describe 'without a type' do
    let(:params) { default_params.except(:type) }

    it 'raises an error' do
      expect { subject }.to raise_error('invalid type: ')
    end
  end

  describe 'with an invalid type' do
    let(:params) { default_params.merge(type: :test) }

    it 'raises an error' do
      expect { subject }.to raise_error('invalid type: test')
    end
  end

  describe 'segmenting by score' do
    let(:params) { default_params }
    let(:type) { :score }

    it 'groups by score range' do
      is_expected.to eq({
        'score_0' => 0.0,
        'score_1_to_25' => 0.0,
        'score_26_to_50' => 0.0,
        'score_51_to_75' => 0.0,
        'score_76_to_100' => 1.0
      })
    end

    describe 'scoped by user' do
      let(:params) { default_params.merge(scope: :user) }

      it 'groups by score range' do
        is_expected.to eq({
          'score_0' => 0.0,
          'score_1_to_25' => 0.0,
          'score_26_to_50' => 1.0,
          'score_51_to_75' => 0.0,
          'score_76_to_100' => 0.0
        })
      end
    end
  end
end
