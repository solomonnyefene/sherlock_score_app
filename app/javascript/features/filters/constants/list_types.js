const AND = 'and';
const OR = 'or';
const THEN = 'then';

const LIST_TYPES = [
  {
    key: OR,
    type: OR,
    label: 'any',
  },
  {
    key: AND,
    type: AND,
    label: 'all',
  },
];

const NESTED_LIST_TYPES = [
  {
    key: OR,
    type: OR,
    label: 'OR',
  },
  {
    key: AND,
    type: AND,
    label: 'AND',
  },
];

const OPERATORS = {
  and: AND,
  or: OR,
  then: THEN,
};

export { AND, OR, THEN, LIST_TYPES, NESTED_LIST_TYPES, OPERATORS, };
