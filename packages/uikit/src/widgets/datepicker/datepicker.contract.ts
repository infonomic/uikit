import type { ComponentContract } from '../../components/@types/contract.js'

export const datePickerContract = {
  name: 'DatePicker',
  module: 'widgets/datepicker/datepicker.module.css',
  parts: {
    container: {
      plainClass: 'infonomic-datepicker-container',
      moduleClass: 'container',
    },
    input: {
      plainClass: 'infonomic-datepicker-input',
      moduleClass: 'input',
    },
    inputWrapper: {
      plainClass: 'infonomic-datepicker-input-wrapper',
      moduleClass: 'input-wrapper',
    },
    positioner: {
      plainClass: 'infonomic-datepicker-positioner',
      moduleClass: 'positioner',
    },
    content: {
      plainClass: 'infonomic-datepicker-content',
      moduleClass: 'content',
      states: ['data-open', 'data-side'],
    },
    contentComponents: {
      plainClass: 'infonomic-datepicker-content-components',
      moduleClass: 'content-components',
    },
    statusAndActions: {
      plainClass: 'infonomic-datepicker-status-and-actions',
      moduleClass: 'status-and-actions',
    },
    contentStatus: {
      plainClass: 'infonomic-datepicker-content-status',
      moduleClass: 'content-status',
    },
    contentActions: {
      plainClass: 'infonomic-datepicker-content-actions',
      moduleClass: 'content-actions',
    },
    contentActionsButton: {
      plainClass: 'infonomic-datepicker-content-actions-button',
      moduleClass: 'content-actions-button',
      suppliedVariables: ['--violet-7'],
    },
    arrow: {
      plainClass: 'infonomic-datepicker-arrow',
      moduleClass: 'arrow',
    },
    close: {
      plainClass: 'infonomic-datepicker-close',
      moduleClass: 'close',
      suppliedVariables: ['--violet-11'],
    },
    timePickerContainer: {
      plainClass: 'infonomic-datepicker-time-picker-container',
      moduleClass: 'time-picker-container',
    },
    timePickerScrollArea: {
      plainClass: 'infonomic-datepicker-time-picker-scroll-area',
      moduleClass: 'time-picker-scroll-area',
    },
    timePicker: {
      plainClass: 'infonomic-datepicker-time-picker',
      moduleClass: 'time-picker',
    },
    timePickerButton: {
      plainClass: 'infonomic-datepicker-time-picker-button',
      moduleClass: 'time-picker-button',
    },
  },
} as const satisfies ComponentContract
