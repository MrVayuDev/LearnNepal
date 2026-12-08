/**
 * LearnNepal — Theme Controller v4 (Daylight Editorial)
 * Enforces crisp Daylight Studio mode across all devices
 */
(function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', 'light');
    root.classList.remove('dark');

    try {
        localStorage.removeItem('learnnepal-theme');
    } catch (e) {
        // ignore storage errors
    }

    window.LearnNepalTheme = {
        get: function () { return 'light'; },
        set: function () {
            root.setAttribute('data-theme', 'light');
            root.classList.remove('dark');
            return 'light';
        },
        toggle: function () {
            return 'light';
        }
    };
})();
