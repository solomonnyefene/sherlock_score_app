require 'rails_helper'

RSpec.describe FilterTree::SignedUpAtFilter do
  let(:type) { 'signed_up_at' }

  it_behaves_like :filters

  describe 'validations' do
    context 'when type is not "signed_up_at"' do
      subject { described_class.new(type: 'foo', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end
  end

  describe '#to_h' do
    subject do
      described_class.new(
        type: 'signed_up_at',
        date_range: {
          type: 'preset',
          preset: 'ever'
        },
        db: db,
        timezone: 'UTC'
      )
    end

    it 'returns a hash with the correct properties' do
      expect(subject.to_h.deep_symbolize_keys).to eq(
        type: 'signed_up_at',
        negate: false,
        dateRange: {
          type: 'preset',
          preset: 'ever'
        }
      )
    end
  end

  describe '#to_sql' do
    before { Timecop.freeze('2018-11-29T00:00:00Z') }
    after  { Timecop.return }

    subject do
      described_class.new(
        type: 'signed_up_at',
        date_range: {
          type: 'preset',
          preset: 'ever'
        },
        db: db,
        timezone: 'UTC',
        scope: scope
      )
    end

    context 'when user-scoped' do
      let(:scope) { 'user' }

      it 'returns the correct SQL' do
        expect(subject.to_sql.gsub('( ', '(').gsub(' )', ')')).to eq(%[
          SELECT users.id AS user_id
          FROM users
          INNER JOIN user_trait_values utv
            ON utv.user_id = users.id
            AND utv.trait_id = (
              SELECT id
              FROM user_traits
              WHERE name = 'created_at'
            )
          INNER JOIN trait_values tv
            ON tv.id = last_value_id
          WHERE CAST(
            UNIX_TIMESTAMP(
              IF(
                tv.value RLIKE '^[0-9]{9,10}$',
                FROM_UNIXTIME(tv.value),
                CONVERT_TZ(
                  STR_TO_DATE(
                    REPLACE(LEFT(tv.value, 19), ' ', 'T'),
                    '%Y-%m-%dT%H:%i:%S'),
                  RIGHT(REPLACE(tv.value, 'Z', '+00:00'), 6),
                  @@global.time_zone
                )
              )
            ) * 1000 AS UNSIGNED
          )
          BETWEEN 0 AND 1543449600000
        ].squish.gsub('( ', '(').gsub(' )', ')'))
      end
    end

    context 'when group-scoped' do
      let(:scope) { 'account' }

      it 'returns the correct SQL' do
        expect(subject.to_sql.gsub('( ', '(').gsub(' )', ')')).to eq(%[
          SELECT groups.id AS group_id
          FROM groups
          LEFT JOIN group_trait_values gtv
            ON gtv.group_id = groups.id
            AND gtv.trait_id = (
              SELECT id
              FROM group_traits
              WHERE name = 'created_at'
            )
          LEFT JOIN trait_values tv
            ON tv.id = last_value_id
          LEFT JOIN (
            SELECT
              group_id,
              MIN(
                CAST(
                  UNIX_TIMESTAMP(
                    IF(
                      tv.value RLIKE '^[0-9]{9,10}$',
                      FROM_UNIXTIME(tv.value),
                      CONVERT_TZ(
                        STR_TO_DATE(
                          REPLACE(LEFT(tv.value, 19), ' ', 'T'),
                          '%Y-%m-%dT%H:%i:%S'),
                        RIGHT(REPLACE(tv.value, 'Z', '+00:00'), 6),
                        @@global.time_zone
                      )
                    )
                  ) * 1000 AS UNSIGNED
                )
              ) AS min_created_at
            FROM user_groups
            INNER JOIN user_trait_values utv
              ON utv.user_id = user_groups.user_id
              AND utv.trait_id = (
                SELECT id
                FROM user_traits
                WHERE name = 'created_at'
              )
            INNER JOIN trait_values tv
              ON tv.id = last_value_id
            GROUP BY group_id
          ) min_created_at
            ON min_created_at.group_id = groups.id
          WHERE IFNULL(
            CAST(
              UNIX_TIMESTAMP(
                IF(
                  tv.value RLIKE '^[0-9]{9,10}$',
                  FROM_UNIXTIME(tv.value),
                  CONVERT_TZ(
                    STR_TO_DATE(
                      REPLACE(LEFT(tv.value, 19), ' ', 'T'),
                      '%Y-%m-%dT%H:%i:%S'),
                    RIGHT(REPLACE(tv.value, 'Z', '+00:00'), 6),
                    @@global.time_zone
                  )
                )
              ) * 1000 AS UNSIGNED
            ),
            min_created_at
          )
          BETWEEN 0 AND 1543449600000
        ].squish.gsub('( ', '(').gsub(' )', ')'))
      end
    end
  end
end
