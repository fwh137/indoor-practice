// Aggregate each year's static question bank before initialization.
// Classic scripts deliberately share the original global state; load in HTML order.
const banks = [bank110, bank111, bank112, bank113, bank114, bank115];
const questions = [
  ...banks.slice(0,5).flatMap(bank => bank.questions.filter(q => !q.mock)),
  ...banks.slice(0,5).flatMap(bank => bank.questions.filter(q => q.mock)),
  ...bank115.questions
];
const aiAnswers = Object.assign({}, ...banks.map(bank => bank.answers));
const aiDiagrams = Object.assign({}, ...banks.map(bank => bank.diagrams));
const aiRefs = Object.assign({}, ...banks.map(bank => bank.refs));
