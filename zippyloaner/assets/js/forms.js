(function () {
  'use strict';

  var ENDPOINT = '';
  var PHONE = '(251) 281-0020';
  var POST = '60 Chelsea Corners #2012, Chelsea, AL 35043';

  var FALLBACK = 'We could not send that automatically. Please call ' + PHONE +
                 ' or write to ' + POST + ', and we will handle your request.';

  function wire(formId, statusId, okMessage) {
    var form = document.getElementById(formId);
    var status = document.getElementById(statusId);
    if (!form || !status) return;

    var submit = form.querySelector('button[type="submit"]');
    var offline = form.querySelector('.form-offline');
    if (ENDPOINT) {
      if (submit) submit.disabled = false;
      if (offline) offline.hidden = true;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = { form: formId };
      new FormData(form).forEach(function (v, k) { data[k] = v; });

      if (!ENDPOINT) {
        status.textContent = FALLBACK;
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; }
      status.textContent = 'Sending…';

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        form.reset();
        status.textContent = okMessage;
      }).catch(function () {
        status.textContent = FALLBACK;
      }).then(function () {
        if (btn) { btn.disabled = false; }
      });
    });
  }

  wire('contactForm', 'contactStatus', 'Thanks — your message has been sent. We will reply to the address you gave us.');
  wire('unsubForm', 'unsubStatus', 'That address has been submitted for removal from our marketing lists.');
  wire('dnsForm', 'dnsStatus', 'Your request has been received. We will verify it and respond within the timeframe required by law.');
})();
