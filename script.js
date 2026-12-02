(function () {
    'use strict';
    const audience = new URLSearchParams(window.location.search).get('guests');
    const greeting = document.getElementById('invitation-title');
    if (greeting) {
        greeting.textContent = audience === 'family'
            ? 'Дорогие родные и близкие!'
            : 'Дорогие друзья!';
    }
    const eventDate = new Date('2027-01-10T15:30:00+03:00');
    function word(n, one, few, many) {
        if (n % 100 > 10 && n % 100 < 20) return many;
        if (n % 10 === 1) return one;
        return n % 10 > 1 && n % 10 < 5 ? few : many;
    }
    function tick() {
        const diff = Math.max(0, eventDate.getTime() - Date.now());
        const values = { days: Math.floor(diff / 86400000), hours: Math.floor(diff / 3600000) % 24, minutes: Math.floor(diff / 60000) % 60, seconds: Math.floor(diff / 1000) % 60 };
        const words = { days: ['День', 'Дня', 'Дней'], hours: ['Час', 'Часа', 'Часов'], minutes: ['Минута', 'Минуты', 'Минут'], seconds: ['Секунда', 'Секунды', 'Секунд'] };
        for (const id of Object.keys(values)) {
            document.getElementById(id).textContent = String(values[id]).padStart(2, '0');
            document.getElementById(id + '-title').textContent = word(values[id], ...words[id]);
        }
        document.getElementById('countdown-finished').hidden = diff > 0;
    }
    tick();
    setInterval(tick, 1000);
    const form = document.getElementById('rsvp-form');
    const button = document.getElementById('rsvp-submit');
    const status = document.getElementById('rsvp-status');
    let pending = false, requestId = '', previousAnswer = '', timeout;
    function showStatus(message, state) { status.textContent = message; status.dataset.state = state; }
    function finish() {
        pending = false;
        clearTimeout(timeout);
        button.disabled = false;
        button.textContent = 'Отправить ответ';
        form.removeAttribute('aria-busy');
    }
    form.addEventListener('submit', function (event) {
        if (pending) { event.preventDefault(); return; }
        const name = document.getElementById('guest-name');
        name.value = name.value.trim();
        if (!name.value || !form.reportValidity()) { event.preventDefault(); return; }
        const endpoint = window.RSVP_ENDPOINT;
        if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint || '')) {
            event.preventDefault();
            showStatus('Отправка пока не подключена. Пожалуйста, попробуйте позже.', 'error');
            return;
        }
        const answer = name.value + '\n' + new FormData(form).get('attendance');
        if (answer !== previousAnswer || !requestId) {
            requestId = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2);
            previousAnswer = answer;
        }
        document.getElementById('rsvp-request-id').value = requestId;
        document.getElementById('rsvp-origin').value = window.location.origin;
        form.action = endpoint;
        pending = true;
        form.setAttribute('aria-busy', 'true');
        button.disabled = true;
        button.textContent = 'Отправляю…';
        showStatus('Сохраняю ваш ответ…', 'pending');
        timeout = setTimeout(function () {
            finish();
            showStatus('Не удалось подтвердить сохранение. Проверьте соединение и попробуйте ещё раз.', 'error');
        }, 30000);
    });
    window.addEventListener('message', function (event) {
        if (!/^https:\/\/(?:[a-z0-9-]+-)?script\.googleusercontent\.com$/.test(event.origin)) return;
        const data = event.data;
        if (!pending || !data || data.type !== 'birthday-rsvp' || data.requestId !== requestId) return;
        finish();
        if (data.ok === true) {
            showStatus('Спасибо! Ваш ответ сохранён.', 'success');
            button.textContent = 'Ответ сохранён';
            button.disabled = true;
            form.querySelectorAll('input').forEach(function (input) { input.disabled = true; });
        } else showStatus(data.error || 'Не получилось сохранить ответ. Пожалуйста, попробуйте ещё раз.', 'error');
    });
}());
