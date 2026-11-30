import type { ComponentContract } from '../@types/contract.js'

export const tableContract = {
  name: 'Table',
  module: 'components/table/table.module.css',
  parts: {
    container: {
      plainClass: 'infonomic-table-container',
      moduleClass: 'table-container',
    },
    scroller: {
      plainClass: 'infonomic-table-scroller',
      moduleClass: 'table-scroller',
    },
    root: {
      plainClass: 'infonomic-table',
      moduleClass: 'table',
    },
    body: {
      description: 'The `<tbody>`. A hook only: no styles of its own.',
      plainClass: 'infonomic-table-body',
    },
    header: {
      plainClass: 'infonomic-table-header',
      moduleClass: 'table-header',
    },
    row: {
      plainClass: 'infonomic-table-row',
      moduleClass: 'table-row',
    },
    headingCell: {
      plainClass: 'infonomic-table-heading-cell',
      moduleClass: 'table-heading-cell',
    },
    cell: {
      plainClass: 'infonomic-table-cell',
      moduleClass: 'table-cell',
    },
    footer: {
      plainClass: 'infonomic-table-footer',
      moduleClass: 'table-footer',
    },
  },
} as const satisfies ComponentContract
