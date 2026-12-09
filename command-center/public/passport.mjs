// Consumer-side design fixtures only. Inputs describe the outcome of a hypothetical verifier.
export const passportStates = [
  ['invalid', 'Unverified pass', 'Verify again to request a supported pass.'],
  ['scope', 'Different scope', 'Request a pass for this community.'],
  ['expired', 'Pass expired', 'Verify again for a fresh pass.'],
  ['used', 'Pass already used', 'Request a new single-use pass.'],
  ['revoked', 'Membership replaced or revoked', 'Check the current membership with the door operator.'],
  ['deny', 'Membership unconfirmed', 'Review the eligibility information.'],
  ['unavailable', 'Could not check', 'Try again later. Public Briefs stay available.'],
  ['pass', 'Verified member', 'This example confirms eligibility for this scope.']
];
export function fixtureState(input) {
  if (!input || input.supported !== true || input.trusted !== true) return 'invalid';
  if (input.scopeMatches !== true) return 'scope';
  if (input.fresh !== true) return 'expired';
  if (input.unused !== true) return 'used';
  if (input.current === false) return 'revoked';
  if (input.result === 'deny') return 'deny';
  if (input.current !== true || input.statusAvailable !== true || input.result !== 'pass') return 'unavailable';
  return 'pass';
}
const valid = { supported:true, trusted:true, scopeMatches:true, fresh:true, unused:true, current:true, result:'pass', statusAvailable:true };
export const examples = [
  { ...valid, trusted:false }, { ...valid, scopeMatches:false }, { ...valid, fresh:false },
  { ...valid, unused:false }, { ...valid, current:false }, { ...valid, result:'deny' },
  { ...valid, statusAvailable:false }, valid
];
