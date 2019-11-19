module App
  class SegmentationsController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        segment = nil
        if params[:segment_id] != "-1" && params[:segment_id] != "0"
          segment = params[:segment_id]
        end

        segmentation_params = {
          scope: params[:scope],
          trait_id: params[:trait_id],
          active: (params[:active] == 'true' || params[:segment_id] == '-1'),
          profile_id: @score.id,
          segment_id: segment,
          limit: params[:limit],
        }

        if %i[score activation recent_adoption overall_adoption tenure].include?(params[:trait_id].to_sym)
          i = -1
          total = 0

          semijoins = {
            score_0: {
              value: '0%',
              semijoin: %[{"type":"and","operands":[{"negate":false,"comparison_mode":"less_than_or_equal_to","score_id":#{@score.id},"comparison_string":0,"type":"score"}],"scope":"#{params[:scope]}"}],
            },
            score_1_to_25: {
              value: '1 to 25%',
              semijoin: %[{"type":"and","operands":[{"negate":false,"comparison_mode":"in_range","score_id":#{@score.id},"comparison_range_min":0.00001,"comparison_range_max":25,"type":"score"}],"scope":"#{params[:scope]}"}],
            },
            score_26_to_50: {
              value: '26 to 50%',
              semijoin: %[{"type":"and","operands":[{"negate":false,"comparison_mode":"in_range","score_id":#{@score.id},"comparison_range_min":25.00001,"comparison_range_max":50,"type":"score"}],"scope":"#{params[:scope]}"}],
            },
            score_51_to_75: {
              value: '51 to 75%',
              semijoin: %[{"type":"and","operands":[{"negate":false,"comparison_mode":"in_range","score_id":#{@score.id},"comparison_range_min":50.00001,"comparison_range_max":75,"type":"score"}],"scope":"#{params[:scope]}"}],
            },
            score_76_to_100: {
              value: 'Above 75%',
              semijoin: %[{"type":"and","operands":[{"negate":false,"comparison_mode":"greater_than_or_equal_to","score_id":#{@score.id},"comparison_string":75,"type":"score"}],"scope":"#{params[:scope]}"}],
            },
            activation_0: { value: '0 steps', activation: 0 },
            activation_1: { value: '1 step', activation: 1 },
            activation_2: { value: '2 steps', activation: 2 },
            activation_3: { value: '3 steps', activation: 3 },
            activation_4: { value: '4 steps', activation: 4 },
            activation_5: { value: '5 steps', activation: 5 },
            activation_6: { value: '6 steps', activation: 6 },
            activation_7: { value: '7 steps', activation: 7 },
            activation_8: { value: '8 steps', activation: 8 },
            recent_adoption_0: { value: '0%', disable_breakdown: true },
            recent_adoption_1_to_25: { value: '1 to 25%', disable_breakdown: true },
            recent_adoption_26_to_50: {  value: '26 to 50%', disable_breakdown: true },
            recent_adoption_51_to_75: { value: '51 to 75%', disable_breakdown: true },
            recent_adoption_76_to_100: { value: 'Above 75%', disable_breakdown: true },
            overall_adoption_0: { value: '0%', disable_breakdown: true },
            overall_adoption_1_to_25: { value: '1 to 25%', disable_breakdown: true },
            overall_adoption_26_to_50: { value: '26 to 50%', disable_breakdown: true },
            overall_adoption_51_to_75: { value: '51 to 75%', disable_breakdown: true },
            overall_adoption_76_to_100: { value: 'Above 75%', disable_breakdown: true },
            tenure_0_to_30: {
              value: 'Less than one month',
              semijoin: %[{"type":"and","operands":[{"date_range":{"type":"after","date":"-P30D"},"score_id":11,"type":"signed_up_at"}],"scope":"#{params[:scope]}"}],
            },
            tenure_30_to_90: {
              value: 'One to three months',
              semijoin: %[{"type":"and","operands":[{"date_range":{"type":"between","date":"-P90D/-P30D"},"score_id":11,"type":"signed_up_at"}],"scope":"#{params[:scope]}"}],
            },
            tenure_90_to_365: {
              value: 'Three months to one year',
              semijoin: %[{"type":"and","operands":[{"date_range":{"type":"between","date":"-P365D/-P90D"},"score_id":11,"type":"signed_up_at"}],"scope":"#{params[:scope]}"}],
            },
            tenure_over_365: {
              value: 'Over one year',
              semijoin: %[{"type":"and","operands":[{"date_range":{"type":"before","date":"-P365D"},"score_id":11,"type":"signed_up_at"}],"scope":"#{params[:scope]}"}],
            }
          }

          @values = query.segmentation_sherlock(
            **segmentation_params,
            type: params[:trait_id]
          ).all.first.map do |bucket, value|
            i += 1
            total += value.to_i
            {
              id: i,
              value: bucket,
              others: false,
              occurrence: value.to_i,
              **semijoins[bucket.to_sym]
            }
          end
          @total = total
        else
          @values = query.segmentation(**segmentation_params).all.map do |curr_segment|
            curr_segment["others"] = curr_segment["others"] == 1

            curr_segment
          end
          @total = query.segmentation_total(**segmentation_params).first.values.first
        end
      end
    end
  end
end
