import filter from 'lodash/filter';
import includes from 'lodash/includes';
import keyBy from 'lodash/keyBy';
import { useStateful } from 'react-hanger';

import { COMPARE_TO_OPTIONS } from 'features/filters/components/edit/trend_editor';
import {
  DEFAULT_GROUP_TRAITS,
  DEFAULT_USER_TRAITS,
  DISPLAY_TRAITS
} from '../../../constants';

export default (workflow, scoresStore, traitsStore) => {
  workflow = workflow || { alert: {}, target: { detail: {} } };

  const initialScoreProfile =
    scoresStore.scores.items.find(({ id }) => id === workflow.alert.score_id) ||
    {};

  const scope = workflow.alert.scope || 'user';
  const filterType =
    (workflow.alert.custom_filter && workflow.alert.custom_filter.type) ||
    'and';
  const operands =
    workflow.alert.custom_filter && workflow.alert.custom_filter.operands;
  const scoreOperands = (workflow.alert.score_filter && operands) || null;
  const innerScoreType =
    workflow.alert.score_filter && workflow.alert.score_filter.type;
  const optionsByValue = keyBy(COMPARE_TO_OPTIONS, 'value');

  const defaultScoreType = {
    value: 'increase',
    label: 'increases by'
  };

  const action = useStateful({
    key: workflow.target.detail.key || workflow.alert.frequency,
    channel: workflow.target.name,
    detail: {
      key: workflow.target.key || workflow.alert.frequency,
      ...workflow.target.detail
    }
  });

  let scoreType = { ...defaultScoreType };
  const defaultScoreCompare = optionsByValue[null];
  let compareOption = { ...defaultScoreCompare };
  const scoreAmount =
    workflow.alert.score_filter &&
    workflow.alert.score_filter.comparison_string;
  const ActivationAmount =
    workflow.alert.activation_filter &&
    workflow.alert.activation_filter.comparison_string;

  const getTraits = (scope, isActivation) => {
    const {
      alert: { display_traits }
    } = workflow;

    const {
      traits: { items = [] }
    } = traitsStore;

    const activation = isActivation
      ? [
          {
            value: 'activation_rate',
            label: 'Activation'
          }
        ]
      : [];

    const traits =
      scope === 'user' ? DEFAULT_USER_TRAITS : DEFAULT_GROUP_TRAITS;
    const allTraits = DISPLAY_TRAITS[scope];

    if (display_traits) {
      const defaultTraits = filter(allTraits, ({ value }) =>
        includes(display_traits, value)
      );
      let customTraits;
      if (items.length > 0) {
        customTraits = filter(
          items,
          ({ id, scope: itemScope }) =>
            itemScope === scope &&
            includes(display_traits, `${scope}_trait_${id}`)
        ).map(({ id, name }) => ({
          value: `${scope}_trait_${id}`,
          label: name
        }));
      } else {
        const allTraitValues = allTraits.map(t => t.value);
        customTraits = display_traits
          .filter(trait => !allTraitValues.includes(trait))
          .map(trait => ({
            label: trait,
            value: trait
          }));
      }

      return [...customTraits, ...defaultTraits];
    }

    return [...activation, ...traits];
  };

  const getScope = _scope => ({
    scope: {
      value: _scope === 'user' ? 'user' : 'group',
      label: _scope === 'user' ? 'user' : 'account'
    }
  });

  switch (innerScoreType) {
    case 'score_trend':
      scoreType = workflow.alert.score_filter.negate
        ? {
            value: 'decrease',
            label: 'decreases by'
          }
        : {
            value: 'increase',
            label: 'increases by'
          };

      compareOption =
        optionsByValue[workflow.alert.score_filter.compare_to || null];
      break;

    case 'score':
      scoreType =
        workflow.alert.score_filter.comparison_mode === 'greater_than'
          ? {
              value: 'rise',
              label: 'rises above'
            }
          : {
              value: 'drop',
              label: 'drops below'
            };
      break;

    default:
      scoreType = {
        value: 'increase',
        label: 'increases by'
      };
  }

  const isCustom = workflow.alert.filter_type === 'custom';
  const isNewUser = workflow.alert.filter_type === 'new_user';
  const isNewAccount = workflow.alert.filter_type === 'new_account';

  return {
    action,
    channel: useStateful({
      key: workflow.target.name,
      connectionAuthorizationId: workflow.target.connection_authorization_id,
      slackChannel: {
        value: workflow.target.detail.channel_id
      }
    }),
    trigger: useStateful({
      key: isNewAccount || isNewUser ? 'new_user' : workflow.alert.filter_type,
      segment: {
        ...getScope(scope),
        value: workflow.alert.segment_id,
        user: {
          operands: (scope === 'user' && operands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        },
        group: {
          operands: (scope === 'user' && operands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        }
      },
      scoreProfile: {
        value: workflow.alert.score_id,
        label: initialScoreProfile.name
      },
      activation_rate: {
        ...getScope(scope),
        user: {
          id: workflow.alert.activation_id || 0,
          amount: (scope === 'user' && ActivationAmount) || 0,
          operands: (scope === 'user' && scoreOperands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        },
        group: {
          id: workflow.alert.activation_id || 0,
          amount: (scope !== 'user' && ActivationAmount) || 0,
          operands: (scope !== 'user' && scoreOperands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        }
      },
      custom: {
        scope: {
          value: isCustom && scope !== 'user' ? 'group' : 'user',
          label: isCustom && scope !== 'user' ? 'account' : 'user'
        },
        user: {
          operands: (scope === 'user' && operands) || [],
          type: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        },
        group: {
          operands: (scope === 'account' && operands) || [],
          type: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        }
      },
      new_user: {
        scope: 'user',
        type: workflow.alert.new_user_action || 'signed_up',
        operands: (scope === 'user' && scoreOperands) || null,
        new_user_action: 'signed_up',
        filterType: {
          value: filterType,
          label: filterType === 'and' ? 'all' : 'any'
        }
      },
      score: {
        ...getScope(scope),
        user: {
          type: (scope === 'user' && scoreType) || defaultScoreType,
          amount: (scope === 'user' && scoreAmount) || 0,
          operands: (scope === 'user' && scoreOperands) || null,
          compare: (scope === 'user' && compareOption) || defaultScoreCompare,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        },
        group: {
          type: (scope !== 'user' && scoreType) || defaultScoreType,
          amount: (scope !== 'user' && scoreAmount) || 0,
          operands: (scope !== 'user' && scoreOperands) || null,
          compare: (scope === 'user' && compareOption) || defaultScoreCompare,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        }
      }
    }),
    frequency: useStateful({
      key: workflow.alert.frequency || 'realtime'
    }),
    traits: useStateful({
      key: 'display_traits',
      display: {
        user: getTraits('user', Boolean(workflow.alert.activation_id)),
        group: getTraits('group', Boolean(workflow.alert.activation_id))
      }
    })
  };
};
