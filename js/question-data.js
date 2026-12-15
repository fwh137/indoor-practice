// Academic exam banks and legacy stable IDs. Keep existing records keyed by ID.
const priorBanks = [bank110, bank111, bank112, bank113, bank114, bank115];
const earlierBanks = [bank107, bank108, bank109];
const banks = [...earlierBanks, ...priorBanks];
const questions = [
  ...priorBanks.slice(0,5).flatMap(bank => bank.questions.filter(q => !q.mock)),
  ...priorBanks.slice(0,5).flatMap(bank => bank.questions.filter(q => q.mock)),
  ...bank115.questions,
  ...earlierBanks.flatMap(bank => bank.questions)
];
const aiAnswers = Object.assign({}, ...banks.map(bank => bank.answers));
const aiDiagrams = Object.assign({}, ...banks.map(bank => bank.diagrams));
const aiRefs = Object.assign({}, ...banks.map(bank => bank.refs));
