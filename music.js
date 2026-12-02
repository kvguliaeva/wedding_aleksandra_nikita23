(function () {
    'use strict';
    const audio = document.getElementById('invitation-audio');
    const button = document.getElementById('music-toggle');
    const label = document.getElementById('music-toggle-label');
    const status = document.getElementById('music-status');
    if (!audio || !button || !label || !status) return;
    let pending = false;
    let unavailable = false;
    audio.volume = 0.35;

    function updateControl() {
        const playing = !audio.paused && !audio.ended;
        button.setAttribute('aria-pressed', String(playing));
        button.setAttribute('aria-label', playing ? 'Поставить музыку на паузу' : 'Включить музыку');
        label.textContent = playing ? 'Музыка' : 'Включить музыку';
    }
    async function playMusic() {
        if (pending || unavailable) return;
        pending = true;
        button.disabled = true;
        label.textContent = 'Загрузка…';
        try {
            await audio.play();
            status.textContent = 'Играет Tony Christie — Happy Birthday Baby.';
        } catch (error) {
            if (error.name === 'NotAllowedError') {
                status.textContent = 'Нажмите «Включить музыку», чтобы запустить песню.';
            } else {
                status.textContent = 'Не удалось включить музыку. Попробуйте ещё раз.';
            }
        } finally {
            pending = false;
            button.disabled = unavailable;
            if (!unavailable) updateControl();
        }
    }
    function afterOpening() {
        button.hidden = false;
        if (!unavailable && !pending) updateControl();
    }
    button.addEventListener('click', function () {
        if (!audio.paused && !audio.ended) {
            audio.pause();
            status.textContent = 'Музыка на паузе.';
        } else playMusic();
    });
    audio.addEventListener('playing', updateControl);
    audio.addEventListener('pause', updateControl);
    audio.addEventListener('ended', updateControl);
    audio.addEventListener('error', function () {
        unavailable = true;
        button.disabled = true;
        button.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-label', 'Музыка недоступна');
        label.textContent = 'Музыка недоступна';
        status.textContent = 'Не удалось загрузить песню.';
    });
    // Dispatched synchronously inside the cover click, while activation is valid.
    document.addEventListener('invitation:opening', playMusic, {once: true});
    document.addEventListener('invitation:opened', afterOpening, {once: true});
    if (!document.documentElement.classList.contains('invitation-closed')) afterOpening();
}());
