const pixForm = document.getElementById('pixForm');
const keyInput = document.getElementById('pixKey');
const nameInput = document.getElementById('pixName');
const taxInput = document.getElementById('pixTax');
const taxField = document.getElementById('taxField');
const pixResult = document.getElementById('pixResult');
const cpfFormat = /^\d{11}$/;
const keyTypes = {
  CPF: { mode: 'numeric', example: '12345678900', hint: '11 digits, numbers only', valid: value => cpfFormat.test(value) },
  'E-mail': { mode: 'email', example: 'name@email.com', hint: 'Enter a valid email address', valid: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) },
  Phone: { mode: 'tel', example: '+5511987654321', hint: 'Brazilian mobile number (+55 optional)', valid: value => /^(?:\+55)?[1-9]\d9\d{8}$/.test(value.replace(/[ ()-]/g, '')) },
  EVP: { mode: 'text', example: 'Random key for Pagsmile', hint: 'Enter your random key for Pagsmile', valid: value => /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value) }
};

function showFieldError(input, message) {
  const field = input.closest('.pix-field');
  const error = field.querySelector('.pix-error');
  field.querySelector('small').hidden = Boolean(message);
  error.textContent = message;
  error.hidden = !message;
  input.setAttribute('aria-invalid', String(Boolean(message)));
}

function switchKeyType() {
  const type = pixForm.elements.pixType.value;
  const config = keyTypes[type];
  document.getElementById('keyLabel').textContent = 'Account (' + type + ')';
  document.getElementById('keyHelp').textContent = config.hint;
  keyInput.value = '';
  keyInput.inputMode = config.mode;
  keyInput.placeholder = config.example;
  taxField.hidden = taxInput.disabled = type === 'CPF';
  pixForm.elements.document_id.value = '';
  showFieldError(keyInput, '');
  showFieldError(taxInput, '');
}

function resetPixForm() {
  pixForm.reset();
  switchKeyType();
  showFieldError(nameInput, '');
}

function fieldError(input) {
  if (input === nameInput) {
    const value = input.value.trim();
    return value.length >= 5 && value.length <= 100 && /^[A-Za-z]+(?: +[A-Za-z]+)+$/.test(value)
      ? '' : 'Enter your first and last name using 5–100 letters and spaces.';
  }
  if (input === taxInput) return cpfFormat.test(input.value) ? '' : 'Enter exactly 11 digits.';
  const type = pixForm.elements.pixType.value;
  return keyTypes[type].valid(input.value) ? '' : 'Enter a valid ' + type + ' account.';
}

function normalizeName() {
  nameInput.value = nameInput.value.normalize('NFD').replace(/\p{M}/gu, '').trim().replace(/ +/g, ' ');
}

pixForm.elements.pixType.forEach(radio => radio.addEventListener('change', switchKeyType));
for (const input of [keyInput, nameInput, taxInput]) {
  input.addEventListener('blur', () => {
    if (input === nameInput) normalizeName();
    if (input.value || input.getAttribute('aria-invalid') === 'true') showFieldError(input, fieldError(input));
  });
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') showFieldError(input, fieldError(input));
  });
}

pixForm.addEventListener('submit', event => {
  event.preventDefault();
  normalizeName();
  for (const input of [keyInput, nameInput, taxInput]) {
    if (!input.disabled) showFieldError(input, fieldError(input));
  }
  const invalid = pixForm.querySelector('[aria-invalid="true"]:enabled');
  if (invalid) {
    invalid.focus();
    return;
  }
  pixForm.elements.document_id.value = taxInput.disabled ? keyInput.value : taxInput.value;
  syncDailyUsage();
  renderQueue();
  receiptFeedback.textContent = queueRank === 1 ? 'You are first in line.' :
    boosts >= dailyLimit ? 'Daily ad speed-up limit reached.' : '';
  pixResult.showModal();
});
pixResult.addEventListener('close', back);
