(function () {
    'use strict';
    const root = document.documentElement;
    const cover = document.getElementById('invitation-opener');
    const content = document.getElementById('invitation-content');
    const button = document.getElementById('invitation-open');
    const panel = cover && cover.querySelector('.invitation-opener__panel--right');
    if (!cover || !content || !button || !panel) {
        root.classList.remove('invitation-closed');
        return;
    }
    let opening = false;
    let finished = false;
    let fallback;
    const previousRestoration = history.scrollRestoration;
    content.inert = true;
    content.setAttribute('aria-hidden', 'true');
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    function resetScroll() {
        if (!finished) window.scrollTo(0, 0);
    }
    resetScroll();
    window.addEventListener('pageshow', resetScroll);

    function finishOpening() {
        if (!opening || finished) return;
        finished = true;
        window.clearTimeout(fallback);
        root.classList.remove('invitation-closed', 'invitation-opening');
        content.inert = false;
        content.removeAttribute('aria-hidden');
        cover.hidden = true;
        if ('scrollRestoration' in history) history.scrollRestoration = previousRestoration;
        document.dispatchEvent(new Event('invitation:opened'));
        const title = document.getElementById('birthday-title');
        if (title) {
            title.setAttribute('tabindex', '-1');
            title.focus({preventScroll: true});
        }
    }
    function openInvitation() {
        if (opening) return;
        opening = true;
        button.disabled = true;
        root.classList.add('invitation-opening');
        document.dispatchEvent(new Event('invitation:opening'));
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        fallback = window.setTimeout(finishOpening, reduced ? 250 : 3400);
    }
    // A real guest click also starts the music in the same user gesture.
    cover.addEventListener('click', openInvitation);
    panel.addEventListener('animationend', function (event) {
        if (event.target === panel && event.animationName === 'invitation-open-right') finishOpening();
    });
}());
