/* =============================================
   form.js — Contact Form with EmailJS
   =============================================

   SETUP (one-time, takes ~5 minutes):
   -------------------------------------
   1. Go to https://www.emailjs.com and create a FREE account.
   2. In the dashboard, add an Email Service (Gmail, Outlook, etc.)
      → copy your SERVICE ID below.
   3. Create an Email Template using these variables:
        {{from_name}}   {{from_email}}   {{phone}}   {{message}}
      → copy your TEMPLATE ID below.
   4. Go to Account → API Keys → copy your PUBLIC KEY below.
   5. Replace the three placeholder strings below with your real values.

   ============================================= */

const EMAILJS_PUBLIC_KEY  = 'sPVrYzC8MhyNZcSIY';
const EMAILJS_SERVICE_ID  = 'service_udjgzwl';
const EMAILJS_TEMPLATE_ID = 'template_4a73xp9';

/* ── Initialise EmailJS ── */
(function () {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
})();

/* ── DOM References ── */
const form         = document.getElementById('contactForm');
const submitBtn    = document.getElementById('submitBtn');
const successState = document.getElementById('successState');
const successEmail = document.getElementById('successEmail');
const resetBtn     = document.getElementById('resetBtn');
const charCount    = document.getElementById('charCount');
const messageBox   = document.getElementById('message');
const MAX_CHARS    = 500;

/* ── Character Counter ── */
messageBox.addEventListener('input', () => {
  const len = messageBox.value.length;
  charCount.textContent = `${len} / ${MAX_CHARS}`;
  charCount.style.color = len > MAX_CHARS * 0.9
    ? 'hsl(355, 75%, 60%)'
    : 'var(--text-muted)';
  if (len > MAX_CHARS) messageBox.value = messageBox.value.slice(0, MAX_CHARS);
});

/* ── Validation helpers ── */
const validators = {
  fullName (val) {
    if (!val.trim())           return 'Please enter your full name.';
    if (val.trim().length < 2) return 'Name must be at least 2 characters.';
    return null;
  },
  email (val) {
    if (!val.trim()) return 'Please enter your email address.';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(val)) return 'Please enter a valid email address.';
    return null;
  },
  message (val) {
    if (!val.trim())            return 'Please enter your message.';
    if (val.trim().length < 10) return 'Message must be at least 10 characters.';
    return null;
  },
};

function setFieldState (groupId, errorId, errorMsg) {
  const group = document.getElementById(groupId);
  const error = document.getElementById(errorId);
  if (errorMsg) {
    group.classList.add('has-error');
    error.textContent = errorMsg;
  } else {
    group.classList.remove('has-error');
    error.textContent = '';
  }
  return !errorMsg;
}

function validateAll () {
  const nameErr    = validators.fullName(document.getElementById('fullName').value);
  const emailErr   = validators.email(document.getElementById('email').value);
  const messageErr = validators.message(document.getElementById('message').value);

  const nameOk    = setFieldState('group-name',    'error-name',    nameErr);
  const emailOk   = setFieldState('group-email',   'error-email',   emailErr);
  const messageOk = setFieldState('group-message', 'error-message', messageErr);

  return nameOk && emailOk && messageOk;
}

/* ── Inline validation on blur ── */
document.getElementById('fullName').addEventListener('blur', function () {
  setFieldState('group-name', 'error-name', validators.fullName(this.value));
});
document.getElementById('email').addEventListener('blur', function () {
  setFieldState('group-email', 'error-email', validators.email(this.value));
});
document.getElementById('message').addEventListener('blur', function () {
  setFieldState('group-message', 'error-message', validators.message(this.value));
});

/* ── Toast notifications ── */
function showToast (message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✓' : '✕'}</span> ${message}`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hiding');
    toast.addEventListener('animationend', () => toast.remove());
  }, 4000);
}

/* ── Form Submission ── */
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  if (!validateAll()) {
    // Scroll to first error
    const firstError = form.querySelector('.has-error');
    if (firstError) firstError.querySelector('input, textarea').focus();
    return;
  }

  // Show loading state
  submitBtn.classList.add('loading');
  submitBtn.disabled = true;

  const templateParams = {
    from_name:  document.getElementById('fullName').value.trim(),
    from_email: document.getElementById('email').value.trim(),
    phone:      document.getElementById('phone').value.trim() || 'Not provided',
    message:    document.getElementById('message').value.trim(),
    reply_to:   document.getElementById('email').value.trim(),
  };

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);

    // Show success screen
    form.hidden = true;
    successEmail.textContent = templateParams.from_email;
    successState.hidden = false;
    showToast('Your message was sent successfully!', 'success');

  } catch (err) {
    console.error('EmailJS error:', err);

    const userMessage = err?.status === 400
      ? 'Invalid EmailJS configuration. Check your IDs in form.js.'
      : err?.status === 429
      ? 'Too many requests. Please try again in a moment.'
      : 'Something went wrong. Please try again.';

    showToast(userMessage, 'error');

    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
  }
});

/* ── Reset Form ── */
resetBtn.addEventListener('click', () => {
  form.reset();
  charCount.textContent = '0 / 500';

  // Clear any error states
  document.querySelectorAll('.has-error').forEach(el => el.classList.remove('has-error'));
  document.querySelectorAll('.field-error').forEach(el => el.textContent = '');

  successState.hidden = true;
  form.hidden = false;

  submitBtn.classList.remove('loading');
  submitBtn.disabled = false;
});
