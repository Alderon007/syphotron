const form = document.querySelector('form');
const status = document.querySelector('#status');
const button = form.querySelector('button');

function detectDevice(browser) {
  const ua = browser.userAgent;
  if (/iPad/i.test(ua) || (browser.platform === 'MacIntel' && browser.maxTouchPoints > 1)) {
    return ['iPad', 'iPadOS'];
  }
  if (/iPhone|iPod/i.test(ua)) return ['iPhone', 'iOS'];
  if (browser.userAgentData?.platform === 'Android' || /Android/i.test(ua)) {
    const phone = browser.userAgentData?.mobile ?? /Mobile/i.test(ua);
    return [phone ? 'Android phone' : 'Android tablet', 'Android'];
  }
  return ['', ''];
}

const [device, os] = detectDevice(navigator);
form.elements.device.value = device;
form.elements.os.value = os;

if (os === 'Android' && navigator.userAgentData?.getHighEntropyValues) {
  navigator.userAgentData.getHighEntropyValues(['model']).then(({ model }) => {
    if (model && form.elements.device.value === device &&
        form.elements.os.value === os && !form.elements.model.value &&
        !form.elements.model.disabled) {
      form.elements.model.value = model.trim().slice(0, 100);
    }
  }).catch(() => {
    // The tester can enter the model if the browser withholds it.
  });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  button.disabled = true;
  status.textContent = 'Submitting…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new URLSearchParams(new FormData(form)),
    });
    const result = await response.json();
    if (!response.ok) {
      status.textContent = result.message;
      return;
    }
    form.reset();
    Array.from(form.elements).forEach((input) => { input.disabled = true; });
    status.textContent = result.message;
  } catch {
    status.textContent = 'We couldn’t confirm your signup. Please try again.';
  } finally {
    if (!form.elements.email.disabled) button.disabled = false;
  }
});
