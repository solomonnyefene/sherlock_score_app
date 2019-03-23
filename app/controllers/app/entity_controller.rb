module App
  class EntityController < KmAuthenticatedController
    DEFAULT_BY = 'score'.freeze
    DEFAULT_ORDER = 'DESC'.freeze
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_LOOKBACK = 7

    EXPORT_HEADER_MAP = {
      first_seen: 'tenure',
      last_seen: 'last_active',
      group_name: 'account_name',
      group_id: 'account_id'
    }.freeze

    load_resource :score, parent: true

    def generate_csv(scope, entity_list, include_columns, traits, query)
      trait_columns = traits.map { |id| "#{scope}_trait_#{id}" }

      trait_names = query.traits(
        scope: scope,
        include: { id: true, name: true }
      ).map { |row| [row['id'], row['name']] }.to_h

      trait_header = Array.wrap(params[:traits]).map { |id| "#{scope}_trait_#{trait_slug(trait_names[id.to_i])}" }

      header = include_columns.map { |col| EXPORT_HEADER_MAP[col] || col } + trait_header

      columns = (include_columns + trait_columns).map(&:to_s)

      CSV.generate(headers: true) do |csv|
        csv << header

        entity_list.each do |row|

          # FIXME: best place for these formatting transformations?
          row['score'] = percentage(row['score'])
          row['score_yesterday'] = percentage(row['score_yesterday'])
          row['score_last_period'] = percentage(row['score_last_period'])
          row['score_change'] = percentage(row['score_change'])
          row['activation_rate'] = percentage(row['activation_rate'])
          row['adoption_rate_overall'] = percentage(row['adoption_rate_overall'])
          row['adoption_rate_recent'] = percentage(row['adoption_rate_recent'])
          row['first_seen'] = row['first_seen'] ? Time.at(row['first_seen'].to_f / 1000).iso8601 : nil

          csv << row.values_at(*columns)
        end
      end
    end

    def percentage(value)
      ((value || 0.0) * 100.0).round(1)
    end

    def trait_slug(name)
      name.gsub(/[^a-z0-9_]/, '_').gsub(/__+/, '_').gsub(/^_|_$/, '')
    end

    def query_params
      params.permit(:limit, :offset, :order, :by).to_h.symbolize_keys
    end

    def sort_params
      @sort_params ||= begin
        base = {
          order_by: params[:by] || DEFAULT_BY,
          desc: (params[:order] || DEFAULT_ORDER).casecmp('desc').zero?,
        }

        if request.format.csv?
          base
        else
          base.merge(
            limit: params[:limit] || DEFAULT_LIMIT,
            offset: params[:offset] || DEFAULT_OFFSET
          )
        end
      end
    end
  end
end
