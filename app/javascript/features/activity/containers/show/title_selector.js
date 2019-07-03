import React from "react";
import styles from "./title_selector.module.scss";
import Selector from "components/select";
import useFetch from "util/hooks/use_fecth";
import { eventsDetailPath } from "../../routes/helpers";

export default ({ onChange, value = null, lookback }) => {
  const [{results = []} = {}] = useFetch({
    method: 'get',
    url: eventsDetailPath({ lookback, scope: "all" })
  });

  const parser = _item => ({ name: _item.name, key: _item.id });
  const options = results.map(parser);

  return (
    <Selector
      valueClass={styles.selectorValue}
      options={options}
      onChange={onChange}
      value={value}
    />
  );
};
