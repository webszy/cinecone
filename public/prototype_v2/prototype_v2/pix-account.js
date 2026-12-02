const pixForm = document.getElementById('pixForm');
const keyInput = document.getElementById('pixKey');
const nameInput = document.getElementById('pixName');
const taxInput = document.getElementById('pixTax');
const pixResult = document.getElementById('pixResult');

const cpfFormat = /^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/;
const keyTypes = {
  CPF: { mode: 'numeric', example: '123.456.789-00', hint: 'Must match your CPF format', valid: value => cpfFormat.test(value) },
  'E-mail': { mode: 'email', example: 'name@example.com', hint: 'Enter the e-mail registered as your Pix key', valid: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) },
  Phone: { mode: 'tel', example: '+55 11 99999-0000', hint: 'Include your country code and area code', valid: value => /^\+[1-9]\d{7,14}$/.test(value.replace(/[ ()-]/g,'')) },
  EVP: { mode: 'text', example: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', hint: 'Enter the random Pix key from your banking app', valid: value => /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value) }
};
function showFieldError(input, message) {
  const error = input.closest('.pix-field').querySelector('.pix-error');
  error.textContent = message;
  error.hidden = !message;
  input.setAttribute('aria-invalid', String(Boolean(message)));
}
function switchKeyType() {
  const type = pixForm.elements.pixType.value;
  const config = keyTypes[type];
  document.getElementById('keyLabel').textContent = 'Pix Key (' + type + ')';
  document.getElementById('keyHelp').textContent = config.hint;
  keyInput.value = '';
  keyInput.inputMode = config.mode;
  keyInput.placeholder = config.example;
  showFieldError(keyInput, '');
}
function resetPixForm() {
  pixForm.reset();
  switchKeyType();
  showFieldError(nameInput, '');
  showFieldError(taxInput, '');
}
pixForm.elements.pixType.forEach(radio => radio.addEventListener('change', switchKeyType));
[keyInput, nameInput, taxInput].forEach(input => input.addEventListener('input', () => showFieldError(input, '')));
pixForm.addEventListener('submit', event => {
  event.preventDefault();
  const type = pixForm.elements.pixType.value;
  const key = keyInput.value.trim();
  const tax = taxInput.value.trim();
  const validKey = keyTypes[type].valid(key);
  let taxError = '';
  if (!cpfFormat.test(tax)) taxError = 'Enter an 11-digit CPF.';
  else if (type === 'CPF' && validKey && key.replace(/\D/g,'') !== tax.replace(/\D/g,'')) taxError = 'Use the same CPF as your Pix key.';
  showFieldError(keyInput, validKey ? '' : 'Enter a valid ' + type + ' Pix key.');
  showFieldError(nameInput, /^\S+\s+\S/u.test(nameInput.value.trim()) ? '' : 'Enter your first and last name.');
  showFieldError(taxInput, taxError);
  const invalid = pixForm.querySelector('[aria-invalid="true"]');
  if (invalid) invalid.focus();
  else {
    syncDailyUsage();
    renderQueue();
    receiptFeedback.textContent = queueRank === 1 ? 'You are first in line.' :
      boosts >= dailyLimit ? 'Daily ad speed-up limit reached.' : '';
    pixResult.showModal();
  }
});
pixResult.addEventListener('close', back);
