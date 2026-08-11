/* =============================================
   send-form.js — Generic Form to Email Script
   Uses EmailJS (free, no backend needed)
   =============================================

   SETUP:
   1. Sign up free at https://www.emailjs.com
   2. Add your Email Service (Gmail, Outlook, etc.)
   3. Create a Template with this body:
         {{{form_data}}}
      Set "To Email" to your own email address.
   4. Replace the 3 values below with yours.
   5. Add this to your HTML (before </body>):
         <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
         <script src="send-form.js"></script>
   ============================================= */

const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';
const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

// ── Init EmailJS ──
emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

// ── Point this to your form ──
// Change '#myForm' to your form's id, e.g. '#contactForm' or '#signup-form'
const YOUR_FORM = document.querySelector('#myForm');

YOUR_FORM.addEventListener('submit', function (e) {
  e.preventDefault();

  // Collect ALL form fields automatically
  const fields   = YOUR_FORM.querySelectorAll('input, textarea, select');
  let formData   = '';

  fields.forEach(field => {
    const label = field.name || field.id || field.placeholder || field.type;
    const value = field.value.trim() || '(empty)';

    // Skip hidden fields and submit buttons
    if (field.type === 'hidden' || field.type === 'submit') return;

    // Handle checkboxes / radio buttons
    if ((field.type === 'checkbox' || field.type === 'radio') && !field.checked) return;

    formData += `${label}: ${value}\n`;
  });

  // Send email
  emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
    form_data:   formData,
    page_url:    window.location.href,
    submitted_at: new Date().toLocaleString(),
  })
  .then(() => {
    alert('Message sent successfully!');
    YOUR_FORM.reset();
  })
  .catch(err => {
    console.error('EmailJS error:', err);
    alert('Failed to send. Please try again.');
  });
});
