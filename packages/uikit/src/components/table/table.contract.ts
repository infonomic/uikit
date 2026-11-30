import type { ComponentContract } from '../@types/contract.js'

export const tableContract = {
  name: 'Table',
  module: 'components/table/table.module.css',
  parts: {
    container: {
      description: 'The rounded box around the table, which clips it.',
      plainClass: 'infonomic-table-container',
      moduleClass: 'table-container',
    },
    scroller: {
      description: 'Scrolls the table sideways when it is wider than the container.',
      plainClass: 'infonomic-table-scroller',
      moduleClass: 'table-scroller',
    },
    root: {
      description: 'The `<table>`.',
      plainClass: 'infonomic-table',
      moduleClass: 'table',
    },
    body: {
      description: 'The `<tbody>`. A hook only: no styles of its own.',
      plainClass: 'infonomic-table-body',
    },
    header: {
      description: 'The `<thead>`.',
      plainClass: 'infonomic-table-header',
      moduleClass: 'table-header',
    },
    row: {
      description: 'A table row: a `<tr>`.',
      plainClass: 'infonomic-table-row',
      moduleClass: 'table-row',
    },
    headingCell: {
      description: 'A heading cell: a `<th>`.',
      plainClass: 'infonomic-table-heading-cell',
      moduleClass: 'table-heading-cell',
    },
    cell: {
      description: 'A data cell: a `<td>`.',
      plainClass: 'infonomic-table-cell',
      moduleClass: 'table-cell',
    },
    footer: {
      description: 'The `<tfoot>`.',
      plainClass: 'infonomic-table-footer',
      moduleClass: 'table-footer',
    },
  },
} as const satisfies ComponentContract
