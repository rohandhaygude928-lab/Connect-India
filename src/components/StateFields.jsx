import { INDIAN_STATES_AND_UTS } from '../data/indianStates.js';

function getUnknownOptions(values) {
  return values.filter(value => value && !INDIAN_STATES_AND_UTS.includes(value));
}

export function StateSelect({ value, defaultValue, ...props }) {
  const selected = value ?? defaultValue ?? '';
  const options = getUnknownOptions([selected]);

  return (
    <select {...props} {...(value !== undefined ? { value } : { defaultValue })}>
      <option value="">Select a state or union territory</option>
      {options.map(option => <option value={option} key={option}>{option}</option>)}
      {INDIAN_STATES_AND_UTS.map(state => <option value={state} key={state}>{state}</option>)}
    </select>
  );
}

export function StateMultiSelect({ value, defaultValue, ...props }) {
  const selected = value ?? defaultValue ?? [];
  const options = getUnknownOptions(selected);

  return (
    <select multiple size="5" {...props} {...(value !== undefined ? { value } : { defaultValue })}>
      {options.map(option => <option value={option} key={option}>{option}</option>)}
      {INDIAN_STATES_AND_UTS.map(state => <option value={state} key={state}>{state}</option>)}
    </select>
  );
}
