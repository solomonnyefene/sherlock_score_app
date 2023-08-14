module App
  class SegmentationsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def show
      @score.product.query do |query|
        segment = nil
        if params[:segment_id] != "-1" && params[:segment_id] != "0"
          segment = params[:segment_id]
        end

        segmentation_params = {
          active: (params[:active] == "true" || params[:segment_id] == "-1"),
          limit: params[:limit],
          profile_id: @score.id,
          scope: params[:scope],
          segment_id: segment,
          trait_id: params[:trait_id],
        }

        if sherlock_type?
          @values = map_sherlock_query(query.segmentation_sherlock(
            **segmentation_params,
            type: params[:trait_id]
          ).all.first).sort_by { |val| -val[:occurrence] }

          @total = @values.inject(0) { |sum, result| sum + result[:occurrence] }
        else
          @values = query.segmentation(**segmentation_params).all.map do |curr_segment|
            curr_segment["others"] = curr_segment["others"] == 1

            curr_segment
          end
          @total = query.segmentation_total(**segmentation_params).first.values.first
        end
      end
    end

    private

      def type
        params[:trait_id].to_sym
      end

      def sherlock_type?
        %i[score activation recent_adoption overall_adoption tenure].include?(type)
      end

      def is_percentage_type?
        %i[score recent_adoption overall_adoption].include?(type)
      end

      def map_sherlock_query(query_result)
        results = query_result.map do |bucket, value|
          { id: bucket, occurrence: value.to_i, others: false }
        end.to_a

        if is_percentage_type?
          results = results.map do |result|
            if result[:id].to_s.end_with? "_0"
              { **result, value: "0" }
            elsif result[:id].to_s.end_with? "_25"
              { **result, value: "1 to 25" }
            elsif result[:id].to_s.end_with? "_50"
              { **result, value: "26 to 50" }
            elsif result[:id].to_s.end_with? "_75"
              { **result, value: "51 to 75" }
            else
              { **result, value: "Above 75" }
            end
          end
        end

        semijoin_scope = params[:scope] == "user" ? "user" : "account"

        if type == :score
          base_semijoin = { type: "and", scope: semijoin_scope }
          base_operand = { negate: false, score_id: @score.id, type: "score" }
          ordered_semijoins = [
            { comparison_mode: "less_than_or_equal_to", comparison_string: 0 },
            { comparison_mode: "in_range", comparison_range_min: 0.00001, comparison_range_max: 25 },
            { comparison_mode: "in_range", comparison_range_min: 25.00001, comparison_range_max: 50 },
            { comparison_mode: "in_range", comparison_range_min: 50.00001, comparison_range_max: 75 },
            { comparison_mode: "greater_than_or_equal_to", comparison_string: 75 }
          ]

          return results.map.with_index do |result, index|
            { **result, semijoin: { **base_semijoin, operands: [{ **base_operand, **ordered_semijoins[index] }] } }
          end
        end

        if type == :activation
          activation_total = results.select { |result| result[:id] == "activation_total" }.first[:occurrence]

          return results.select { |result| result[:id] != "activation_total" }.map.with_index do |result, index|
            { **result, value: "#{(index.to_f / activation_total * 100).to_i}%", activation: index }
          end
        end

        if (type == :overall_adoption || type == :recent_adoption)
          return results.map { |result| { **result, value: "#{result[:value]}%", disable_breakdown: true } }
        end

        if type == :tenure
          base_semijoin = { type: "and", scope: semijoin_scope }
          base_operand = { score_id: @score.id, type: "signed_up_at" }
          ordered_semijoins = [
            { date_range: { type: "after", date: "-P30D" } },
            { date_range: { type: "between", date: "-P90D/-P30D" } },
            { date_range: { type: "between", date: "-P365D/-P90D" } },
            { date_range: { type: "between", date: "-P730D/-P365D" } },
            { date_range: { type: "between", date: "-P1095D/-P730D" } },
            { date_range: { type: "between", date: "-P1460D/-P1095D" } },
            { date_range: { type: "between", date: "-P1825D/-P1460D" } },
            { date_range: { type: "before", date: "-P1825D" } }
          ]

          return results.map.with_index do |result, index|
            result_with_value = if result[:id].to_s.end_with? "_30"
              { **result, value: "<1 month" }
            elsif result[:id].to_s.end_with? "_90"
              { **result, value: "1-3 months" }
            elsif result[:id].to_s.end_with? "to_365"
              { **result, value: "3 months to 1 year" }
            elsif result[:id].to_s.end_with? "to_730"
              { **result, value: "1-2 years" }
            elsif result[:id].to_s.end_with? "to_1095"
              { **result, value: "2-3 years" }
            elsif result[:id].to_s.end_with? "to_1460"
              { **result, value: "3-4 years" }
            elsif result[:id].to_s.end_with? "to_1825"
              { **result, value: "4-5 years" }
            else
              { **result, value: "Over 5 years" }
            end

            {
              **result_with_value,
              semijoin: { **base_semijoin, operands: [{ **base_operand, **ordered_semijoins[index] }] }
            }
          end
        end
      end
  end
end
