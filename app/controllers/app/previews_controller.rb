module App
  class PreviewsController < KmAuthenticatedController
    load_resource :score, parent: true

    def index
      authorize! :read, @score

      with_reporting_db do |db|
        @filter_tree = FilterTree::Filter.from_type(db: db, timezone: product.timezone, **filter_tree_params)

        if @filter_tree.valid?
          binding.pry
          @preview = @filter_tree.user_segment? ?
            db.preview_user_segment(**preview_params) :
            db.preview_account_segment(**preview_params)
        else
          render_error status: 400, messages: @filter_tree.errors.full_messages
        end
      end
    end

    private

    def score
      @score
    end

    def product
      @product ||= @score.product
    end

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

      begin
        yield db
      ensure
        db.close
      end
    end

    def segment_params
      Oj.load(params.require(:segment), symbol_keys: true)
    end

    def filter_tree_params
      {
        timezone: product.timezone,
        profile_id: score.id,
        **segment_params
      }
    end

    def preview_params
      params.permit(:limit, :offset, :order).merge(
        profile_id: score.id,
        subquery: @filter_tree.to_sql,
        lookback: score.lookback,
        display_trait: product.display_trait,
        trait_scope: product.display_trait_scope
      ).to_h.compact.deep_symbolize_keys
    end
  end
end
