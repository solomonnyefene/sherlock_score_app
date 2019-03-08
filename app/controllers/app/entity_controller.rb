module App
  class EntityController < KmAuthenticatedController
    DEFAULT_BY = 'score'.freeze
    DEFAULT_ORDER = 'DESC'.freeze
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_LOOKBACK = 7

    load_resource :score, parent: true

    def generate_csv(scope, entity_list, include_columns, traits, query)
      trait_columns = traits.map { |id| "#{scope}_trait_#{id}" }

      trait_names = query.traits(
        scope: scope,
        include: { id: true, name: true }
      ).map { |row| [row['id'], row['name']] }.to_h

      trait_header = Array.wrap(params[:traits]).map { |id| "#{scope}_trait_#{trait_slug(trait_names[id.to_i])}" }

      columns = (include_columns + trait_columns).map(&:to_s)

      CSV.generate(headers: true) do |csv|
        csv << include_columns + trait_header

        entity_list.each do |row|
          csv << row.values_at(*columns)
        end
      end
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
