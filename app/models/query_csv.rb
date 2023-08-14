class QueryCsv
  def initialize(include_columns:, entity_list:, query:, scope: :user, traits:)
    self.include_columns = include_columns
    self.entity_list = entity_list
    self.query = query
    self.scope = scope
    self.traits = traits
  end

  def call
    CSV.generate(headers: true) do |csv|
      csv << header

      entity_list.each do |row|
        row["score"] = percentage(row["score"])
        row["score_yesterday"] = percentage(row["score_yesterday"])
        row["score_last_period"] = percentage(row["score_last_period"])
        row["score_change"] = percentage(row["score_change"])
        row["activation_rate"] = percentage(row["activation_rate"])
        row["adoption_rate_overall"] = percentage(row["adoption_rate_overall"])
        row["adoption_rate_recent"] = percentage(row["adoption_rate_recent"])
        row["first_seen"] = row["first_seen"] ? Time.at(row["first_seen"].to_f / 1000).iso8601 : nil

        csv << row.values_at(*columns)
      end
    end
  end

  private

    attr_accessor :include_columns,
                  :entity_list,
                  :query,
                  :scope,
                  :traits

    def columns
      @columns ||= (include_columns + trait_columns).map(&:to_s)
    end

    def export_header_map
      @export_header_map ||= {
        first_seen: "tenure",
        last_seen: "last_active",
        group_name: "account_name",
        group_id: "account_id"
      }
    end

    def header
      @header ||=
        include_columns.map { |col| export_header_map[col] || col } + trait_header
    end

    def percentage(value)
      ((value || 0.0) * 100.0).round(1)
    end

    def trait_columns
      @trait_columns ||= traits.map { |id| "#{scope}_trait_#{id}" }
    end

    def trait_header
      @trait_header ||=
        traits.map { |id| "#{scope}_trait_#{trait_slug(trait_names[id.to_i])}" }
    end

    def trait_names
      @trait_names ||=
        query
        .traits(scope: scope, include: { id: true, name: true })
        .map { |row| [row["id"], row["name"]] }
        .to_h
    end

    def trait_slug(name)
      name
        .gsub(/[^a-z0-9_]/, "_")
        .gsub(/__+/, "_")
        .gsub(/^_|_$/, "")
    end
end
