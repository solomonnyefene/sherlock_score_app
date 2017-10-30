import React from 'react'
import style from './table.scss'

const Table = () =>
<table className={ style.table }>
  <thead>
    <tr className={ style.tr }>
      <td>hi</td>
      <td>world</td>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>hi</td>
      <td>world</td>
    </tr>
  </tbody>
</table>

export default Table
