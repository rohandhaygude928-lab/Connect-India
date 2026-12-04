export const INDIAN_STATES_AND_UTS = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

const stateAliases = new Map([
  ['nct of delhi', 'Delhi'],
  ['national capital territory of delhi', 'Delhi'],
  ['orissa', 'Odisha'],
  ['uttaranchal', 'Uttarakhand'],
  ['jammu & kashmir', 'Jammu and Kashmir'],
  ['jammu and kashmir', 'Jammu and Kashmir'],
  ['dadra and nagar haveli', 'Dadra and Nagar Haveli and Daman and Diu'],
  ['daman and diu', 'Dadra and Nagar Haveli and Daman and Diu'],
]);

export function normalizeIndianState(value) {
  const state = String(value || '').trim();
  if (!state) return '';
  const alias = stateAliases.get(state.toLowerCase());
  if (alias) return alias;
  return INDIAN_STATES_AND_UTS.find(item => item.toLowerCase() === state.toLowerCase()) || state;
}
