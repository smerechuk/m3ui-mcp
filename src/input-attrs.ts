/**
 * Form fields that split their attributes: `class`, `style` and `data-*` stay on the box, everything else goes on the
 * native control (source: pkg:src/composables/_splitAttrs.ts:3-11; pkg:src/components/MTextField.vue:5-7).
 */
export const INPUT_FIELDS = new Set(['MTextField', 'MNumberField', 'MSelect', 'MAutocomplete', 'MMultiSelect', 'MMultiAutocomplete', 'MTagInput', 'MMaskField', 'MPhoneInput', 'MCheckbox', 'MRadio', 'MSwitch'])

/** Native input attributes such a field forwards to its control. */
export const INPUT_ATTRS = new Set(['maxlength', 'minlength', 'pattern', 'autofocus', 'readonly', 'autocapitalize', 'autocorrect', 'list', 'form', 'size', 'accept', 'capture', 'multiple', 'dirname'])
