export {
  formatEgyptId,
  getAge,
  getBirthDate,
  isValidEgyptId,
  maskEgyptId,
  normalizeEgyptId,
  parseEgyptId,
  parseEgyptIdBatch,
  tryParseEgyptId,
} from './parse.js';
export type { EgyptIdGender, EgyptIdInfo } from './parse.js';
export { EGYPT_GOVERNORATES, getGovernorate } from './governorates.js';
export type { GovernorateInfo } from './governorates.js';
