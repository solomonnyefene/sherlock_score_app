require 'rails_helper'

RSpec.describe Connections::SegmentWorker do
  describe '#perform' do
    let(:access_token) { 'xyzzy' }

    let(:auth) { create(:connection_authorization, credentials: { access_token: access_token }) }

    let(:api) { instance_double(Providers::Segment) }

    before { expect(Providers::Segment).to receive(:new).with(access_token).and_return(api) }

    subject { described_class.new.perform(Oj.load(result.to_json)) }

    let(:result) do
      {
        users: users,
        groups: groups,
        connection_authorization_id: auth.id,
        score_name: 'All Users'
      }
    end

    let(:users) { [] }
    let(:groups) { [] }

    context 'when there are no users or groups' do
      it 'does nothing' do
        expect(api).to_not receive(:batch)

        subject
      end
    end

    context 'when there are users and groups' do
      let(:users) do
        [
          {
            tracking_id: '123',
            email: 'foo@bar.com',
            segments: %w[Foo Bar],
            score: 0.3125
          },
          {
            tracking_id: '456',
            segments: [],
            score: 0.5
          },
          {
            tracking_id: '789',
            segments: [],
            score: 0.75
          },
          {
            tracking_id: '000',
            segments: [],
            score: 1.0
          },
        ]
      end

      let(:groups) do
        [
          {
            tracking_id: '12',
            segments: %w[Foo Bar],
            score: 0.3125
          },
          {
            tracking_id: '45',
            segments: [],
            score: 0.5
          },
          {
            tracking_id: '78',
            segments: [],
            score: 0.75
          },
          {
            tracking_id: '00',
            segments: [],
            score: 1.0
          },
        ]
      end

      it 'includes it as a trait' do
        expect(api).to receive(:batch).with([
          {
            type: 'identify',
            userId: '123',
            traits: {
              'SherlockSegments_AllUsers' => 'Foo, Bar',
              'SherlockScore_AllUsers' => 31.3,
              'email' => 'foo@bar.com'
            },
            context: {
              active: false
            }
          },
          {
            type: 'identify',
            userId: '456',
            traits: {
              'SherlockSegments_AllUsers' => '',
              'SherlockScore_AllUsers' => 50.0
            },
            context: {
              active: false
            }
          },
          {
            type: 'identify',
            userId: '789',
            traits: {
              'SherlockSegments_AllUsers' => '',
              'SherlockScore_AllUsers' => 75.0
            },
            context: {
              active: false
            }
          }
        ]).ordered

        expect(api).to receive(:batch).with([
          {
            type: 'identify',
            userId: '000',
            traits: {
              'SherlockSegments_AllUsers' => '',
              'SherlockScore_AllUsers' => 100.0
            },
            context: {
              active: false
            }
          }
        ]).ordered

        expect(api).to receive(:batch).with([
          {
            type: 'group',
            groupId: '12',
            traits: {
              'SherlockSegments_AllUsers' => 'Foo, Bar',
              'SherlockScore_AllUsers' => 31.3
            }
          },
          {
            type: 'group',
            groupId: '45',
            traits: {
              'SherlockSegments_AllUsers' => '',
              'SherlockScore_AllUsers' => 50.0
            }
          },
          {
            type: 'group',
            groupId: '78',
            traits: {
              'SherlockSegments_AllUsers' => '',
              'SherlockScore_AllUsers' => 75.0
            }
          }
        ]).ordered

        expect(api).to receive(:batch).with([
          {
            type: 'group',
            groupId: '00',
            traits: {
              'SherlockSegments_AllUsers' => '',
              'SherlockScore_AllUsers' => 100.0
            }
          }
        ]).ordered

        subject
      end
    end
  end
end
