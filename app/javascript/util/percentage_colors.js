import theme from 'lib/ui_common/score_theme.module.scss';

export const colors = [
  theme.percent0,
  theme.percent20,
  theme.percent40,
  theme.percent60,
  theme.percent80,
  theme.percent100
];

export default (percentage) => colors[Math.ceil(percentage / 20)];
