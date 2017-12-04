import $ from 'jquery';
import { last, isNumber } from 'underscore';
import { Model } from 'backbone';
import moment from 'moment';
import SessionStorage from 'lib/session_storage';

import BaseCollection from 'collections/base_collection';
import BaseModel from './base_model';
import Period from 'models/period';
import Filters from 'models/filters';
import ProductFiltersReport from './product_filters_report';
import MonitoredSegmentIntegration from './monitored_segment_integration';
import ValidationContext from 'util/validation_context';
import { loadFilterDependenciesForProduct } from 'models/filter_dependency_loader';

const DEFAULT_DATE_RANGE = 'defaultDateRange';
const DEFAULT_DATE_RANGE_VALUE = { preset: 'last_7_days', type: 'preset' };

const ProductFilter = BaseModel.extend({
  defaults: {
    name: ''
  },

  urlRoot: '/app/product_filters',

  constructor (attributes, options) {
    attributes = attributes || {};

    if (!attributes.product_id) {
      throw new Error('Cannot create a filter without a product reference.');
    }

    if (attributes.filterData) {
      this.setFilterData(attributes.filterData);
      delete attributes.filterData;
    }

    Model.call(this, attributes, options);

    this.resetProductFiltersReports();
    this.on('sync', this.resetProductFiltersReports);

    this.resetMonitoredSegmentIntegrations();
    this.on('sync', this.resetMonitoredSegmentIntegrations);

    this._filterInitialized = false;
  },

  toJSON () {
    const data = {
      utf8_name: this.get('name'),
      product_id: this.get('product_id'),
      archived: this.get('archived'),
      total: this.get('total')
    };

    if (this.filterData) {
      data.filter_definition = Filters.serialize(this.filterData);
    }

    return data;
  },

  parse (response) {
    if (response && response.utf8_name) {
      response.name = response.utf8_name;
    }

    return response;
  },

  cloneFilter () {
    const deferred = new $.Deferred();

    if (this.filterData) {
      const filter = this.clone();
      filter.id = undefined;
      filter.unset('id');
      filter.set('archived', !!filter.get('archived'));
      filter.filterData = this.filterData;

      filter.save(null, {
        success () {
          deferred.resolve(filter);
        },
        error () {
          deferred.reject('Error saving cloned filter.');
        }
      });
    } else {
      deferred.reject('Filter data not loaded.');
    }

    return deferred;
  },

  getName () {
    return this.get('name');
  },

  getFilter () {
    return this.filterData;
  },

  getFilterDSL () {
    if (this.filterData) {
      return this.filterData.toJSON();
    } else {
      throw new Error('Cannot get filter DSL on un-initialized filter.');
    }
  },

  getProductFiltersReports () {
    return this._productFiltersReports;
  },

  getMonitoredSegmentIntegrations () {
    return this._monitoredSegmentIntegrations;
  },

  getMonitoredSegmentIntegration (integration_type) {
    return this._monitoredSegmentIntegrations.findWhere({ integration_type });
  },

  loadFilterForProduct (product, force) {
    if (!this._filterInitialized || force) {
      return loadFilterDependenciesForProduct(product)
        .then(() => {
          if (!force && this.get('filter_definition')) {
            this._initialize(product);
          } else {
            return this.fetch().then(() => this._initialize(product));
          }
        })
        .fail(() => {
          alert('There was an error loading your filter.');
        });
    } else {
      return (new $.Deferred()).resolve();
    }
  },

  _initialize (product) {
    this.initializeFilterDataWithProduct(product);
    this._filterInitialized = true;
  },

  loadFilterFromStorage (product) {
    const sessionStorage = SessionStorage.forKey('population');
    const attributes = sessionStorage.get('model') || {};

    this.clear({ silent: true }).set(attributes, { silent: true });
    this.initializeFilterDataWithProduct(product);
  },

  initializeFilterDataWithProduct (product) {
    const filterDefinition = this.get('filter_definition');

    if (filterDefinition && filterDefinition.filter) {
      this.setFilterData(Filters.parse(filterDefinition.filter, product));
    }
  },

  setFilterData (filterData) {
    this.filterData = filterData;

    this.updateDefaultDateRange();

    this.trigger('change:filterData', this);
    this.trigger('change', this);
  },

  resetProductFiltersReports () {
    const reportIds = this.get('report_ids');
    this._initializeProductFiltersReports();

    if (reportIds) {
      this._productFiltersReports.reset(
        reportIds.map(reportId => ({
          id: reportId,
          report_id: reportId,
          product_filter_id: this.id
        }))
      );
    }
  },

  _initializeProductFiltersReports () {
    if (this._productFiltersReports) {
      return;
    }

    this._productFiltersReports = new BaseCollection([], {
      model: ProductFiltersReport
    });
  },

  _initializeMonitoredSegmentIntegrations () {
    if (this._monitoredSegmentIntegrations) {
      return;
    }

    this._monitoredSegmentIntegrations = new BaseCollection([], {
      model: MonitoredSegmentIntegration
    });
  },

  resetMonitoredSegmentIntegrations () {
    const integrations = this.get('monitored_segment_integrations');
    this._initializeMonitoredSegmentIntegrations();

    if (integrations) {
      this._monitoredSegmentIntegrations.reset(
        integrations.map(integration => ({
          id: integration.id,
          product_filter_id: this.id,
          user_authorization_id: integration.user_authorization_id,
          monitored_segment_id: integration.monitored_segment_id,
          integration_type: integration.integration_type,
          parameters: integration.parameters,
          status: integration.status
        }))
      );
    }
  },

  hasReportId (reportId) {
    return !!(this._productFiltersReports && this._productFiltersReports.get(reportId));
  },

  assignReportRelation (reportId) {
    const relation = new ProductFiltersReport({
      report_id: reportId,
      product_filter_id: this.id
    });

    relation.save(null, {
      success: () => this.fetch(),
      failure: () => alert('There was an error saving to your population')
    });
  },

  unassignReportRelation (reportId) {
    const relation = this._productFiltersReports.find({ report_id: reportId });

    if (relation) {
      relation.destroy({
        success: () => this.fetch(),
        failure: () => alert('There was an error saving to your population')
      });
    }
  },

  updateDefaultDateRange () {
    const options = this.filterData.getOptions();

    if (!options[DEFAULT_DATE_RANGE]) {
      const lastFilter = last(this.filterData.getFlattenedNodes());

      if (lastFilter) {
        const dateRange = lastFilter.get('dateRange');

        if (dateRange) {
          this.filterData.setOption(DEFAULT_DATE_RANGE, dateRange.toJSON());
        }
      } else {
        this.filterData.setOption(DEFAULT_DATE_RANGE, DEFAULT_DATE_RANGE_VALUE);
      }
    }

    if (!this.filterData.get('dateRange')) {
      this.filterData.set({
        dateRange: Period.parse(DEFAULT_DATE_RANGE_VALUE)
      });
    }
  },

  updateCache () {
    // get query ids
    $.ajax({
      url: `${this.urlRoot}/${this.id}/overtime`,
      type: 'POST'
    });
    $.ajax({
      url: `${this.urlRoot}/${this.id}/count`,
      type: 'POST'
    });
  },

  fetchIfNeeded () {
    if (this._needsFetch) {
      this.fetch();
      this._needsFetch = false;
    }
  },

  markNeedsFetch () {
    this._needsFetch = true;
  },

  percentChange () {
    const total = this.get('total');
    const initialTotal = this.get('last_period_total');
    const change = total - initialTotal;
    let percent = change / initialTotal;

    if (change === 0) {
      percent = change;
    }

    return percent;
  },

  totalChange () {
    const initialTotal = this.get('total');
    return initialTotal - this.get('last_period_total');
  },

  activate () {
    const archived = false;

    return this.save({ archived }, { wait: true });
  },

  archive () {
    const archived = true;
    return this.save({ archived }, { wait: true });
  },

  isArchived () {
    return !!this.get('archived');
  },

  isActive () {
    return !this.get('archived');
  },

  isCached () {
    const isCached = !!this.get('last_cached_at');
    const hasTotal = isNumber(this.get('total'));
    const hasLastTotal = isNumber(this.get('last_period_total'));

    return isCached && hasTotal && hasLastTotal;
  },

  isEmpty () {
    return this.getFilter().isEmpty();
  },

  isNewAndEmpty () {
    return this.isNew() && this.isEmpty();
  },

  isNewNotEmpty () {
    return this.isNew() && !this.isEmpty();
  },

  getCreatedAt () {
    return moment(this.get('created_at') * 1000);
  },

  getUpdatedAt () {
    return moment(this.get('updated_at') * 1000);
  },

  getCachedAt () {
    const cachedAt = new Date(this.get('last_cached_at'));
    return moment.utc(cachedAt);
  },

  toParams () {
    return {};
  },

  setProperty (value) {
    this._property = value;
  },

  getProperty () {
    return this._property;
  },

  validateFilter () {
    return this.getFilter().validate();
  },

  validateName () {
    const validator = new ValidationContext(this);

    if (!this.get('name')) {
      validator.addError('name', 'Please enter a name');
    }

    validator.execute();

    return validator.isValid();
  },

  hasZeroWidthFilter () {
    return this.getFilter().hasZeroWidthCondition();
  },

  validate () {
    const validName = this.validateName();
    const validFilter = this.validateFilter();

    if (!validName || !validFilter) {
      return 'Invalid Global Filter';
    }
  }
}, {
  collectionOptions (product) {
    return {
      comparator: 'name',
      url: `/app/products/${product.id}/product_filters.json`
    };
  }
});

export default ProductFilter;
