import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import Loading from 'components/loading_dots';
import Notice from 'components/core/notice';
import ExpressionTree from 'features/filters/containers/expression_tree';
import Filter from 'features/filters/stores/models/filter';
import { DEFAULT_FILTER } from 'features/filters/constants/index';

import { ALL, } from 'features/date_picker/constants/index';
import { AND, OR, } from 'features/filters/constants/index';

import style from './test.scss';

const OPTIONS = {
  listTextPrefix: 'Score profiles will only include people who meet',
  listTextSuffix: 'of the following',
  allowDelete: true,
  listTypes: [AND, OR],
  dateRanges: ALL,
};

@observer
class Test extends Component {
  static propTypes = {
    loading: PropTypes.bool,
    error: PropTypes.string,
  };

  static defaultPropTypes = {
    loading: false,
    error: '',
  };

  constructor (props) {
    super(props);

    this.expressionTree = Filter.parse(DEFAULT_FILTER);
  }

  render () {
    const { loading, error } = this.props;

    if (loading) {
      return <div className={style.loadingContainer}><Loading /></div>;
    }

    return (
      <div className={style.container}>
        {error && <Notice type="error" message={error} />}
        <ExpressionTree
          expressionTree={this.expressionTree}
          editable
          options={OPTIONS}
        />
      </div>
    );
  }
}

export default Test;
