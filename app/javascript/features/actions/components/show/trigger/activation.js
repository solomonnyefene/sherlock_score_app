import React, { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Select from 'react-select';
import safeGet from 'lodash/get';
import isNil from 'lodash/isNil';
import Segment from 'features/segments/stores/models/segment';
import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/alerts/components/show/step';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import { SCOPES, LIST_TYPES } from 'features/filters/constants';
import styles from './activation.module.scss';
import ConditionActivate from 'features/activation/components/index';
import isValid from 'lib/is_valid';
import Input from 'components/input';
import { faTimes } from 'start_up/FontAwesome';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  getActivationsByScoreId,
  activationsCreate,
} from 'features/alerts/routes/helpers';
import api from 'api';
import to from 'util/to';
import { isNumber } from 'lodash';

export const mapToRequest = (trigger) => {
  const scope = trigger.activation_rate.scope.value;
  const activation = trigger.activation_rate[scope];

  const triggerObj = {
    scope: scope === 'user' ? 'user' : 'account',
    activation_id: activation.id,
    activation_filter: {
      comparison_string: activation.amount,
      type: 'activation_rate',
      comparison_mode: 'greater_than_or_equal_to',
    },
    custom_filter:
      !activation.operands || !activation.operands.length
        ? null
        : {
            type: activation.filterType.value,
            operands: activation.operands,
          },
  };

  const customSchemaValidate = [
    {
      key: 'activation_id',
      message: 'Please create a activation',
    },
    {
      key: 'activation_filter',
      message: 'Please input amount comparison',
      validate: (filter = {}) =>
        isNaN(filter.comparison_string) || !isNumber(filter.comparison_string),
    },
    {
      key: 'custom_filter',
      message: 'Missing conditions for filter alert',
      validate: (filter = { operands: [] }) =>
        filter !== null && !filter.operands.length,
    },
  ];

  return isValid(customSchemaValidate, triggerObj);
};

export const isDone = (trigger) => {
  const scope = trigger.activation_rate.scope.value;
  const activation = trigger.activation_rate[scope];
  return Boolean(activation && activation.type && !isNil(activation.amount));
};

const createSegment = (operands, scope, type) => {
  const segment = {
    scope,
    name: '',
    filter_definition: { type, operands },
  };

  return new Segment(null, { ...DEFAULT_SEGMENT, ...segment });
};

const Activation = ({ stepData, completeStep }) => {
  const score_id = stepData.value.scoreProfile.value;
  completeStep();
  const scopeObj = stepData.value.activation_rate.scope;
  const scope = scopeObj.value;
  const activationObj = stepData.value.activation_rate[scope];
  const filterTypeObj = activationObj.filterType;
  const filterType = filterTypeObj.value;
  const operands =
    stepData.value.activation_rate[scope].operands ||
    stepData.value.custom[scope].operands;

  let segment;

  if (operands) {
    segment = createSegment(operands, scope, filterType);
  }

  const updateActivations = (activations) => {
    const activation = activations.find(
      (_activation) => _activation.scope === scopeObj.label
    );

    const id = (activation || {}).id || 'toCreate';

    if (id === activationObj.id) {
      return;
    }

    stepData.setValue({
      ...stepData.value,
      activation_rate: {
        ...stepData.value.activation_rate,
        activations,
        score_id,
        [scope]: {
          ...stepData.value.activation_rate[scope],
          id,
        },
      },
    });
  };

  const fetchActivations = async () => {
    const sameScoreId = Boolean(
      score_id === stepData.value.activation_rate.score_id
    );

    if (sameScoreId) {
      return (stepData.value.activation_rate.activations || []).length
        ? updateActivations(stepData.value.activation_rate.activations)
        : false;
    }

    const [activations, err] = await to(
      api.get(getActivationsByScoreId(score_id))
    );
    if (err) {
      // TODO: Notify
      return;
    }

    updateActivations(activations);
  };

  fetchActivations();

  const toggleFilter = () => {
    stepData.setValue({
      ...stepData.value,
      key: 'activation_rate',
      activation_rate: {
        ...stepData.value.activation_rate,
        [scope]: {
          ...stepData.value.activation_rate[scope],
          operands: operands ? null : [],
        },
      },
    });
  };

  const scopeOptions = SCOPES.map((scopeName) => ({
    value: scopeName,
    label: scopeName === 'group' ? 'account' : scopeName,
  }));

  const setScope = (newScope) => {
    stepData.setValue({
      ...stepData.value,
      key: 'activation_rate',
      activation_rate: {
        ...stepData.value.activation_rate,
        scope: newScope,
      },
    });

    fetchActivations();
  };

  const filterTypeOptions = LIST_TYPES.map((type) => ({
    ...type,
    value: type.key,
  }));

  const setFilterType = (newType) => {
    stepData.setValue({
      ...stepData.value,
      key: 'activation_rate',
      activation_rate: {
        ...stepData.value.activation_rate,
        [scope]: {
          ...stepData.value.activation_rate[scope],
          filterType: newType,
        },
      },
    });
  };

  const onUpdateFilter = () => {
    const newOperands = segment.filter.toObject.operands;

    stepData.setValue({
      ...stepData.value,
      key: 'activation_rate',
      activation_rate: {
        ...stepData.value.activation_rate,
        [scope]: {
          ...stepData.value.activation_rate[scope],
          operands: newOperands,
        },
      },
    });
  };

  const setAmount = (event) => {
    const value = event.target.value;

    stepData.setValue({
      ...stepData.value,
      key: 'activation_rate',
      activation_rate: {
        ...stepData.value.activation_rate,
        [scope]: {
          ...stepData.value.activation_rate[scope],
          amount: parseInt(value),
        },
      },
    });
  };

  const RedirectToCreateActivations = () => {
    completeStep(true);

    const scope = safeGet(stepData.value, 'activation.scope.label', null);

    return (
      <div>
        <Link
          to={{
            pathname: activationsCreate(score_id),
            state: { openActivationTab: scope },
          }}
        >
          Activation is required, please create here
        </Link>
      </div>
    );
  };

  const createActivation = activationObj.id === 'toCreate';

  return (
    <Section>
      <SectionTitle>Trigger an action when...</SectionTitle>
      <SectionContent>
        <div className={styles.line}>
          <span>Any </span>
          <Select
            options={scopeOptions}
            value={scopeObj}
            onChange={setScope}
            placeholder={null}
            className={styles.selectScope}
          />
          {!createActivation && (
            <Fragment>
              <span> activation rate reaches </span>
              <Input
                type="number"
                className={styles.inputNumber}
                onBlur={setAmount}
                format="###%"
                value={activationObj.amount.toString()}
              />

              {!segment && (
                <span>
                  <a className={styles.link} onClick={toggleFilter}>
                    + add filter
                  </a>
                </span>
              )}
            </Fragment>
          )}
        </div>
        {createActivation && <RedirectToCreateActivations />}
        {segment && !createActivation && (
          <div className={styles.filterBox}>
            <div className={styles.close}>
              <a onClick={toggleFilter}>
                <FontAwesomeIcon icon={faTimes} />
              </a>
            </div>
            <div className={styles.line}>
              <span>If the {scope} matches </span>
              <Select
                options={filterTypeOptions}
                value={filterTypeObj}
                onChange={setFilterType}
                placeholder={null}
                className={styles.selectScoreCondition}
              />
              <span> conditions</span>
            </div>
            <ConditionActivate
              allEvents
              scope={scope}
              segment={segment}
              onUpdate={onUpdateFilter}
              lite
              noEvents
            />
          </div>
        )}
      </SectionContent>
    </Section>
  );
};

export default Activation;
