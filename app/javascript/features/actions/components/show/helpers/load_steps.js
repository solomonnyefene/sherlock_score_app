import filter from 'lodash/filter';
import includes from 'lodash/includes';
import keyBy from 'lodash/keyBy';
import { useStateful } from 'react-hanger';

import { COMPARE_TO_OPTIONS } from 'features/filters/components/edit/trend_editor';
import {
  DEFAULT_GROUP_TRAITS,
  DEFAULT_USER_TRAITS,
  DISPLAY_TRAITS,
} from '../../../constants';

export default (action, scoresStore, traitsStore) => {
  action = action || { alert: {}, target: { detail: {} } };

  const initialScoreProfile =
    scoresStore.scores.items.find(({ id }) => id === action.alert.score_id) ||
    {};

  const scope = action.alert.scope || 'user';
  const filterType =
    (action.alert.custom_filter && action.alert.custom_filter.type) || 'and';
  const operands =
    action.alert.custom_filter && action.alert.custom_filter.operands;
  const scoreOperands = (action.alert.score_filter && operands) || null;
  const innerScoreType =
    action.alert.score_filter && action.alert.score_filter.type;
  const optionsByValue = keyBy(COMPARE_TO_OPTIONS, 'value');

  const defaultScoreType = {
    value: 'increase',
    label: 'increases by',
  };

  const actionStep = useStateful({
    key: action.target.detail.key || action.alert.frequency,
    channel: action.target.name,
    detail: {
      key: action.target.key || action.alert.frequency,
      ...action.target.detail,
    },
  });

  let scoreType = { ...defaultScoreType };
  const defaultScoreCompare = optionsByValue[null];
  let compareOption = { ...defaultScoreCompare };
  const scoreAmount =
    action.alert.score_filter && action.alert.score_filter.comparison_string;
  const ActivationAmount =
    action.alert.activation_filter &&
    action.alert.activation_filter.comparison_string;

  const getTraits = (scope, isActivation) => {
    const {
      alert: { display_traits },
    } = action;

    const {
      traits: { items = [] },
    } = traitsStore;

    const activation = isActivation
      ? [
          {
            value: 'activation_rate',
            label: 'Activation',
          },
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
          label: name,
        }));
      } else {
        const allTraitValues = allTraits.map((t) => t.value);
        customTraits = display_traits
          .filter((trait) => !allTraitValues.includes(trait))
          .map((trait) => ({
            label: trait,
            value: trait,
          }));
      }

      return [...customTraits, ...defaultTraits];
    }

    return [...activation, ...traits];
  };

  const getScope = (_scope) => ({
    scope: {
      value: _scope === 'user' ? 'user' : 'group',
      label: _scope === 'user' ? 'user' : 'account',
    },
  });

  switch (innerScoreType) {
    case 'score_trend':
      scoreType = action.alert.score_filter.negate
        ? {
            value: 'decrease',
            label: 'decreases by',
          }
        : {
            value: 'increase',
            label: 'increases by',
          };

      compareOption =
        optionsByValue[action.alert.score_filter.compare_to || null];
      break;

    case 'score':
      scoreType =
        action.alert.score_filter.comparison_mode === 'greater_than'
          ? {
              value: 'rise',
              label: 'rises above',
            }
          : {
              value: 'drop',
              label: 'drops below',
            };
      break;

    default:
      scoreType = {
        value: 'increase',
        label: 'increases by',
      };
  }

  const isCustom = action.alert.filter_type === 'custom';
  const isNewUser = action.alert.filter_type === 'new_user';
  const isNewAccount = action.alert.filter_type === 'new_account';

  return {
    action: actionStep,
    channel: useStateful({
      key: action.target.name,
      connectionAuthorizationId: action.target.connection_authorization_id,
      slackChannel: {
        value: action.target.detail.channel_id,
      },
      detail: {
        trait: action.target.detail.trait,
        trait_value: action.target.detail.trait_value,
      },
      intercom_tag_ids: action.target.detail.intercom_tag_ids,
    }),
    trigger: useStateful({
      key: isNewAccount || isNewUser ? 'new_user' : action.alert.filter_type,
      segment: {
        ...getScope(scope),
        value: action.alert.segment_id,
        user: {
          operands: (scope === 'user' && operands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any',
          },
        },
        group: {
          operands: (scope === 'user' && operands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any',
          },
        },
      },
      scoreProfile: {
        value: action.alert.score_id,
        label: initialScoreProfile.name,
      },
      activation_rate: {
        ...getScope(scope),
        user: {
          id: action.alert.activation_id || 0,
          amount: (scope === 'user' && ActivationAmount) || 0,
          operands: (scope === 'user' && scoreOperands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any',
          },
        },
        group: {
          id: action.alert.activation_id || 0,
          amount: (scope !== 'user' && ActivationAmount) || 0,
          operands: (scope !== 'user' && scoreOperands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any',
          },
        },
      },
      custom: {
        scope: {
          value: isCustom && scope !== 'user' ? 'group' : 'user',
          label: isCustom && scope !== 'user' ? 'account' : 'user',
        },
        user: {
          operands: (scope === 'user' && operands) || [],
          type: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any',
          },
        },
        group: {
          operands: (scope === 'account' && operands) || [],
          type: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any',
          },
        },
      },
      new_user: {
        scope: 'user',
        type: action.alert.new_user_action || 'signed_up',
        operands: (scope === 'user' && scoreOperands) || null,
        new_user_action: 'signed_up',
        filterType: {
          value: filterType,
          label: filterType === 'and' ? 'all' : 'any',
        },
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
            label: filterType === 'and' ? 'all' : 'any',
          },
        },
        group: {
          type: (scope !== 'user' && scoreType) || defaultScoreType,
          amount: (scope !== 'user' && scoreAmount) || 0,
          operands: (scope !== 'user' && scoreOperands) || null,
          compare: (scope === 'user' && compareOption) || defaultScoreCompare,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any',
          },
        },
      },
    }),
    frequency: useStateful({
      key: action.alert.frequency || 'realtime',
    }),
    traits: useStateful({
      key: 'display_traits',
      display: {
        user: getTraits('user', Boolean(action.alert.activation_id)),
        group: getTraits('group', Boolean(action.alert.activation_id)),
      },
    }),
  };
};
