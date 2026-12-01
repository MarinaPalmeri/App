// Determina il saluto in base all'ora corrente
function getGreeting(hour) {
    if (hour >= 6 && hour < 12) {
        return "Buongiorno, Marina! 🎄☕";
    } else if (hour >= 12 && hour < 19) {
        return "Buon pomeriggio, Marina! 🧣";
    } else if (hour >= 19 && hour < 22) {
        return "Buonasera, Marina! 🕯️✨";
    } else {
        return "Buonanotte, Marina! 🌙❄️";
    }
}

// Inizializza le date del calendario della spazzatura
function initTrashDates() {
    const now = new Date();
    
    // Mostra la data odierna sopra il calendario spazzatura
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    const dateFormatted = now.toLocaleDateString('it-IT', options);
    const casaDateEl = document.getElementById('casa-current-date');
    if (casaDateEl) {
        casaDateEl.innerHTML = `<i class="fa-regular fa-calendar mr-1.5 text-[#e2b4bd]"></i> ${dateFormatted.charAt(0).toUpperCase() + dateFormatted.slice(1)}`;
    }

    const currentDay = now.getDay();
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(now);
    monday.setDate(now.getDate() + distanceToMonday);

    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const el = document.getElementById(`date-${i}`);
        if (el) el.innerText = d.getDate();
    }

    // Giovedì alternato
    const refDate = new Date(2026, 8, 24);
    const daysSinceMonday = (now.getDay() + 6) % 7;
    const currentThursday = new Date(now);
    currentThursday.setDate(now.getDate() - daysSinceMonday + 3);
    currentThursday.setHours(0, 0, 0, 0);
    const refDay = Date.UTC(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
    const currentThursdayDay = Date.UTC(currentThursday.getFullYear(), currentThursday.getMonth(), currentThursday.getDate());
    const diffWeeks = Math.round((currentThursdayDay - refDay) / (7 * 24 * 60 * 60 * 1000));
    const thursdayContainer = document.getElementById('thursday-badge-container');

    if (thursdayContainer) {
        if (Math.abs(diffWeeks) % 2 === 0) {
            thursdayContainer.innerHTML = `<span class="waste-badge waste-plastic px-3 py-1 rounded-full font-medium">Plastica & Alluminio</span>`;
        } else {
            thursdayContainer.innerHTML = `<span class="waste-badge waste-unsorted px-3 py-1 rounded-full font-medium">Indifferenziata</span>`;
        }
    }
}

// Aggiorna data e orologio in tempo reale
function updateDateTime() {
    const now = new Date();
    const hour = now.getHours();
    
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    const todayStr = now.toLocaleDateString('it-IT', options);
    const dateEl = document.getElementById('current-date');
    if (dateEl) dateEl.innerText = todayStr.charAt(0).toUpperCase() + todayStr.slice(1);
    
    const hours = String(hour).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const timeEl = document.getElementById('current-time');
    if (timeEl) timeEl.innerText = `${hours}:${minutes}:${seconds}`;

    const greetingEl = document.getElementById('greeting-text');
    if (greetingEl) greetingEl.innerText = getGreeting(hour);
}

// --- METEO E MOOD DEL GIORNO ---
const weatherDescriptions = {
    0: ['Sereno', '☀️'],
    1: ['Prevalentemente sereno', '🌤️'],
    2: ['Parzialmente nuvoloso', '⛅'],
    3: ['Nuvoloso', '☁️'],
    45: ['Nebbia', '🌫️'],
    48: ['Nebbia', '🌫️'],
    51: ['Pioviggine', '🌦️'],
    53: ['Pioviggine', '🌦️'],
    55: ['Pioviggine intensa', '🌧️'],
    61: ['Pioggia leggera', '🌦️'],
    63: ['Pioggia', '🌧️'],
    65: ['Pioggia intensa', '⛈️'],
    71: ['Neve leggera', '🌨️'],
    73: ['Neve', '❄️'],
    75: ['Neve intensa', '❄️'],
    80: ['Rovesci leggeri', '🌦️'],
    81: ['Rovesci', '🌧️'],
    82: ['Rovesci intensi', '⛈️'],
    95: ['Temporale', '⛈️'],
    96: ['Temporale con grandine', '⛈️'],
    99: ['Temporale con grandine', '⛈️']
};

function renderWeather(temperature, weatherCode, location = 'La tua zona', details = {}) {
    const summaryEl = document.getElementById('weather-summary');
    const iconEl = document.getElementById('weather-icon');
    const locationEl = document.getElementById('weather-location');
    const temperatureEl = document.getElementById('weather-temperature');
    if (!summaryEl || !iconEl || !locationEl || !temperatureEl) return;

    const weather = weatherDescriptions[weatherCode] || ['Meteo variabile', '🌤️'];
    const formatValue = (value, suffix = '') => value !== null && value !== undefined && Number.isFinite(Number(value))
        ? `${Math.round(Number(value))}${suffix}`
        : '--';

    temperatureEl.innerText = formatValue(temperature, '°C');
    summaryEl.innerText = weather[0];
    iconEl.innerText = weather[1];
    locationEl.innerText = location;
    document.getElementById('weather-high-low').innerText = `${formatValue(details.maximum, '°C')} / ${formatValue(details.minimum, '°C')}`;
    document.getElementById('weather-rain').innerText = `${formatValue(details.rainChance, '%')}`;
    document.getElementById('weather-apparent-temperature').innerText = `Percepita ${formatValue(details.apparentTemperature, '°C')}`;
    document.getElementById('weather-wind').innerText = `${formatValue(details.windSpeed, ' km/h')}`;
    document.getElementById('weather-humidity').innerText = `${formatValue(details.humidity, '%')}`;
}

async function initWeather() {
    const refreshButton = document.getElementById('weather-refresh');
    const refreshIcon = document.getElementById('weather-refresh-icon');
    if (refreshButton) refreshButton.disabled = true;
    refreshIcon?.classList.add('fa-spin');

    const loadWeather = async (latitude, longitude, location) => {
        const parameters = new URLSearchParams({
            latitude,
            longitude,
            current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
            daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
            forecast_days: '1',
            wind_speed_unit: 'kmh',
            timezone: 'auto'
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${parameters}`);
        if (!response.ok) throw new Error('Weather request failed');
        const data = await response.json();
        renderWeather(data.current.temperature_2m, data.current.weather_code, location, {
            maximum: data.daily.temperature_2m_max[0],
            minimum: data.daily.temperature_2m_min[0],
            rainChance: data.daily.precipitation_probability_max[0],
            apparentTemperature: data.current.apparent_temperature,
            windSpeed: data.current.wind_speed_10m,
            humidity: data.current.relative_humidity_2m
        });
    };

    try {
        if (navigator.geolocation) {
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
            });
            await loadWeather(position.coords.latitude, position.coords.longitude, 'La tua zona');
        } else {
            await loadWeather(41.9028, 12.4964, 'Roma');
        }
    } catch (error) {
        try {
            await loadWeather(41.9028, 12.4964, 'Roma');
        } catch (fallbackError) {
            renderWeatherUnavailable();
        }
    } finally {
        if (refreshButton) refreshButton.disabled = false;
        refreshIcon?.classList.remove('fa-spin');
    }
}

function renderWeatherUnavailable() {
    document.getElementById('weather-temperature').innerText = '--°C';
    document.getElementById('weather-summary').innerText = 'Meteo non disponibile';
    document.getElementById('weather-icon').innerText = '🌫️';
    document.getElementById('weather-location').innerText = 'Controlla la connessione e riprova.';
    document.getElementById('weather-apparent-temperature').innerText = 'Percepita --°C';
    ['weather-high-low', 'weather-rain', 'weather-wind', 'weather-humidity']
        .forEach(id => document.getElementById(id).innerText = '--');
}

function initMoodTracker() {
    const moodButtons = document.querySelectorAll('.mood-button');
    const savedMoodLabel = document.getElementById('mood-saved-label');
    const feedbackEl = document.getElementById('mood-feedback');
    const todayKey = new Date().toISOString().split('T')[0];
    const savedMood = localStorage.getItem(`lifehub_mood_${todayKey}`);
    const moodFeedback = {
        felice: 'Goditi questo bel momento.',
        serena: 'Resta nel tuo ritmo tranquillo.',
        stanca: 'Oggi puoi rallentare.',
        pensierosa: 'Un pensiero alla volta.',
        energica: 'Porta energia a una cosa.'
    };
    let savedLabelTimeout;

    const showMood = (mood, announceSaved = false) => {
        moodButtons.forEach(button => {
            const isSelected = button.dataset.mood === mood;
            button.classList.toggle('is-selected', isSelected);
            button.setAttribute('aria-pressed', String(isSelected));
        });
        if (feedbackEl) feedbackEl.innerText = moodFeedback[mood] || 'Ogni giornata ha il suo ritmo.';
        if (announceSaved && savedMoodLabel) {
            clearTimeout(savedLabelTimeout);
            savedMoodLabel.innerText = mood ? 'Salvato ❄️' : 'Rimosso';
            savedMoodLabel.classList.remove('opacity-0');
            savedLabelTimeout = setTimeout(() => savedMoodLabel.classList.add('opacity-0'), 1400);
        }
    };

    moodButtons.forEach(button => {
        button.addEventListener('click', () => {
            const moodKey = `lifehub_mood_${todayKey}`;
            if (localStorage.getItem(moodKey) === button.dataset.mood) {
                localStorage.removeItem(moodKey);
                showMood(null, true);
            } else {
                localStorage.setItem(moodKey, button.dataset.mood);
                showMood(button.dataset.mood, true);
            }
        });
    });

    if (savedMood) showMood(savedMood);
}

function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function initHomeDashboard() {
    initHomeImages();
    renderHomeTasks();
}

function showHomeBackgroundStatus(message, position = 'top') {
    const status = document.getElementById('home-background-status');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('is-bottom', Boolean(message) && position === 'bottom');
    status.classList.toggle('hidden', !message);
}

function toggleHomeBackgroundSettings() {
    const button = document.getElementById('home-background-button');
    const settings = document.getElementById('home-background-settings');
    if (!button || !settings) return;
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    if (isExpanded) {
        hideHomeAccentPresetEditors();
        setHomeBackgroundPreviewExpanded(false);
    }
    button.setAttribute('aria-expanded', String(!isExpanded));
    settings.classList.toggle('hidden', isExpanded);
    if (!isExpanded) resizeHomeBackgroundPositionPreview();
}

function toggleHomeBackgroundPreviewExpansion() {
    const settings = document.getElementById('home-background-settings');
    if (!settings) return;
    setHomeBackgroundPreviewExpanded(!settings.classList.contains('is-preview-expanded'));
}

function setHomeBackgroundPreviewExpanded(expanded) {
    const settings = document.getElementById('home-background-settings');
    const button = document.getElementById('home-background-preview-toggle');
    const frame = document.getElementById('home-background-preview-frame');
    const label = button?.querySelector('span');
    const icon = button?.querySelector('i');
    if (!settings || !button || !frame) return;

    settings.classList.toggle('is-preview-expanded', expanded);
    frame.classList.toggle('hidden', !expanded);
    button.setAttribute('aria-expanded', String(expanded));
    if (label) label.textContent = expanded ? 'Riduci anteprima' : 'Espandi anteprima';
    icon?.classList.toggle('fa-expand', !expanded);
    icon?.classList.toggle('fa-compress', expanded);
    resizeHomeBackgroundPositionPreview();
}

function hideHomeAccentPresetEditors() {
    document.querySelectorAll('[data-home-accent-preset-editor]').forEach(editor => {
        editor.classList.remove('is-visible');
        editor.setAttribute('aria-hidden', 'true');
    });
}

function showHomeAccentPresetEditor(index) {
    hideHomeAccentPresetEditors();
    const editor = document.querySelector(`[data-home-accent-preset-editor="${index}"]`);
    if (!editor) return;
    editor.classList.add('is-visible');
    editor.setAttribute('aria-hidden', 'false');
}

function updateHomeBackgroundBlur(event) {
    const slider = event.target;
    const blur = Number(slider.value);
    if (!Number.isFinite(blur) || blur < 0 || blur > 20) return;
    document.getElementById('home-bg')?.style.setProperty('--home-background-blur', `${blur}px`);
    const output = document.getElementById('home-background-blur-value');
    if (output) output.value = `${blur} px`;
}

function updateHomeBackgroundBrightness(event) {
    const brightness = Number(event.target.value);
    if (!Number.isFinite(brightness) || brightness < 50 || brightness > 150) return;
    document.getElementById('home-bg')?.style.setProperty('--home-background-brightness', String(brightness / 100));
    const output = document.getElementById('home-background-brightness-value');
    if (output) output.value = `${brightness}%`;
}

const homeBackgroundPreviewPointers = new WeakMap();
let homeBackgroundZoomSaveTimer = 0;
let homeBackgroundImageSource = '';
let homeBackgroundImageDimensions = null;

function getHomeBackgroundPosition() {
    const background = document.getElementById('home-bg');
    const readPosition = axis => {
        const value = Number.parseFloat(background?.style.getPropertyValue(`--home-background-position-${axis}`));
        return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 50;
    };
    return { x: readPosition('x'), y: readPosition('y') };
}

function setHomeBackgroundPosition(x, y) {
    const background = document.getElementById('home-bg');
    if (!background || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 100 || y < 0 || y > 100) return;
    background.style.setProperty('--home-background-position-x', `${x}%`);
    background.style.setProperty('--home-background-position-y', `${y}%`);
    updateHomeBackgroundPositionPreview();
}

function getHomeBackgroundZoom() {
    const background = document.getElementById('home-bg');
    const value = Number.parseFloat(background?.style.getPropertyValue('--home-background-zoom'));
    return Number.isFinite(value) ? Math.min(3, Math.max(1, value)) : 1;
}

function setHomeBackgroundZoom(zoom) {
    const background = document.getElementById('home-bg');
    if (!background || !Number.isFinite(zoom)) return;
    const normalized = Math.round(Math.min(3, Math.max(1, zoom)) * 100) / 100;
    background.style.setProperty('--home-background-zoom', String(normalized));
    updateHomeBackgroundPositionPreview();
}

function updateHomeBackgroundPositionPreview() {
    const preview = document.getElementById('home-background-position-preview');
    const previewImage = document.getElementById('home-background-position-preview-image');
    const background = document.getElementById('home-bg');
    if (!preview || !previewImage || !background) return;

    const image = getComputedStyle(background, '::before').backgroundImage;
    previewImage.style.backgroundImage = image;
    loadHomeBackgroundImageDimensions(image);
    const position = getHomeBackgroundPosition();
    const zoom = getHomeBackgroundZoom();
    previewImage.style.setProperty('--home-background-zoom', String(zoom));
    const hasImage = image !== 'none';
    const previewBounds = preview.getBoundingClientRect();
    const previewTravel = hasImage ? getHomeBackgroundPositionTravel(previewBounds, zoom) : { x: 0, y: 0 };
    previewImage.style.setProperty('--home-background-pan-x', `${(50 - position.x) / 100 * previewTravel.x}px`);
    previewImage.style.setProperty('--home-background-pan-y', `${(50 - position.y) / 100 * previewTravel.y}px`);
    const backgroundBounds = background.getBoundingClientRect();
    const backgroundTravel = hasImage ? getHomeBackgroundPositionTravel(backgroundBounds, zoom) : { x: 0, y: 0 };
    background.style.setProperty('--home-background-pan-x', `${(50 - position.x) / 100 * backgroundTravel.x}px`);
    background.style.setProperty('--home-background-pan-y', `${(50 - position.y) / 100 * backgroundTravel.y}px`);
    document.getElementById('home-background-position-placeholder')?.classList.toggle('hidden', image !== 'none');
}

function loadHomeBackgroundImageDimensions(image) {
    const match = /^url\(["']?(.*?)["']?\)$/.exec(image);
    const source = match?.[1];
    if (!source) {
        homeBackgroundImageSource = '';
        homeBackgroundImageDimensions = null;
        return;
    }
    if (source === homeBackgroundImageSource) return;

    homeBackgroundImageSource = source;
    homeBackgroundImageDimensions = null;
    const imageElement = new Image();
    imageElement.onload = () => {
        if (homeBackgroundImageSource === source) {
            homeBackgroundImageDimensions = { width: imageElement.naturalWidth, height: imageElement.naturalHeight };
            updateHomeBackgroundPositionPreview();
        }
    };
    imageElement.onerror = () => {
        if (homeBackgroundImageSource === source) homeBackgroundImageDimensions = null;
    };
    imageElement.src = source;
}

function getHomeBackgroundPositionTravel(bounds, zoom = getHomeBackgroundZoom()) {
    const dimensions = homeBackgroundImageDimensions;
    if (!dimensions?.width || !dimensions.height) return { x: bounds.width, y: bounds.height };

    const scale = Math.min(bounds.width / dimensions.width, bounds.height / dimensions.height) * zoom;
    const width = dimensions.width * scale - bounds.width;
    const height = dimensions.height * scale - bounds.height;
    return { x: Math.max(0, width), y: Math.max(0, height) };
}

function resizeHomeBackgroundPositionPreview() {
    const frame = document.getElementById('home-background-preview-frame');
    const container = frame?.parentElement;
    if (!frame || !container || !container.clientWidth) return;

    const backgroundBounds = document.getElementById('home-bg')?.getBoundingClientRect();
    const screenAspectRatio = backgroundBounds?.width && backgroundBounds.height
        ? backgroundBounds.width / backgroundBounds.height
        : 9 / 19.5;
    const frameStyle = getComputedStyle(frame);
    const frameHorizontalInset = parseFloat(frameStyle.borderLeftWidth) + parseFloat(frameStyle.borderRightWidth) + 6;
    const frameVerticalInset = parseFloat(frameStyle.borderTopWidth) + parseFloat(frameStyle.borderBottomWidth) + 6;
    const expanded = document.getElementById('home-background-settings')?.classList.contains('is-preview-expanded');
    const maxHeight = Math.min(window.innerHeight * (expanded ? 0.58 : 0.3), expanded ? 460 : 220);
    const contentHeight = Math.min(maxHeight - frameVerticalInset, (container.clientWidth - frameHorizontalInset) / screenAspectRatio);
    const contentWidth = contentHeight * screenAspectRatio;
    frame.style.width = `${contentWidth + frameHorizontalInset}px`;
    frame.style.height = `${contentHeight + frameVerticalInset}px`;
    updateHomeBackgroundPositionPreview();
}

function startHomeBackgroundPositionDrag(event) {
    const preview = event.currentTarget;
    const background = document.getElementById('home-bg');
    if (!background || getComputedStyle(background, '::before').backgroundImage === 'none') return;
    if (event.button !== undefined && event.button !== 0) return;

    const pointers = homeBackgroundPreviewPointers.get(preview) || new Map();
    if (pointers.size >= 2) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    homeBackgroundPreviewPointers.set(preview, pointers);
    preview.setPointerCapture(event.pointerId);

    if (pointers.size === 1) {
        const position = getHomeBackgroundPosition();
        preview.dataset.gesturePositionX = String(position.x);
        preview.dataset.gesturePositionY = String(position.y);
        preview.dataset.gestureZoom = String(getHomeBackgroundZoom());
        preview.dataset.dragStartX = String(event.clientX);
        preview.dataset.dragStartY = String(event.clientY);
        preview.dataset.dragPositionX = String(position.x);
        preview.dataset.dragPositionY = String(position.y);
        preview.classList.add('is-dragging');
    } else {
        const [first, second] = Array.from(pointers.values());
        preview.dataset.pinchStartDistance = String(Math.hypot(second.x - first.x, second.y - first.y));
        preview.dataset.pinchStartZoom = String(getHomeBackgroundZoom());
        preview.classList.remove('is-dragging');
    }

    event.preventDefault();
}

function moveHomeBackgroundPositionDrag(event) {
    const preview = event.currentTarget;
    const pointers = homeBackgroundPreviewPointers.get(preview);
    if (!pointers?.has(event.pointerId) || !preview.hasPointerCapture(event.pointerId)) return;

    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size >= 2) {
        const [first, second] = Array.from(pointers.values());
        const startDistance = Number(preview.dataset.pinchStartDistance);
        const startZoom = Number(preview.dataset.pinchStartZoom);
        if (startDistance > 0 && Number.isFinite(startZoom)) {
            const zoomRatio = Math.hypot(second.x - first.x, second.y - first.y) / startDistance;
            setHomeBackgroundZoom(startZoom * zoomRatio);
        }
        event.preventDefault();
        return;
    }
    if (!preview.classList.contains('is-dragging')) return;

    const bounds = preview.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const previewTravel = getHomeBackgroundPositionTravel(bounds);
    const deltaX = previewTravel.x ? (event.clientX - Number(preview.dataset.dragStartX)) / previewTravel.x * 100 : 0;
    const deltaY = previewTravel.y ? (event.clientY - Number(preview.dataset.dragStartY)) / previewTravel.y * 100 : 0;
    const x = Math.round(Math.min(100, Math.max(0, Number(preview.dataset.dragPositionX) - deltaX)) * 100) / 100;
    const y = Math.round(Math.min(100, Math.max(0, Number(preview.dataset.dragPositionY) - deltaY)) * 100) / 100;
    setHomeBackgroundPosition(x, y);
}

function finishHomeBackgroundPositionDrag(event) {
    const preview = event.currentTarget;
    const pointers = homeBackgroundPreviewPointers.get(preview);
    if (!pointers?.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (preview.hasPointerCapture(event.pointerId)) preview.releasePointerCapture(event.pointerId);

    if (pointers.size === 1) {
        const [[, pointer]] = pointers.entries();
        const position = getHomeBackgroundPosition();
        preview.dataset.dragStartX = String(pointer.x);
        preview.dataset.dragStartY = String(pointer.y);
        preview.dataset.dragPositionX = String(position.x);
        preview.dataset.dragPositionY = String(position.y);
        preview.classList.add('is-dragging');
        return;
    }
    if (pointers.size > 1) return;

    preview.classList.remove('is-dragging');
    const position = getHomeBackgroundPosition();
    const zoom = getHomeBackgroundZoom();
    const entries = [];
    if (String(position.x) !== preview.dataset.gesturePositionX) entries.push(['home-background-position-x', position.x]);
    if (String(position.y) !== preview.dataset.gesturePositionY) entries.push(['home-background-position-y', position.y]);
    if (Math.abs(zoom - Number(preview.dataset.gestureZoom)) >= 0.01) entries.push(['home-background-zoom', zoom]);
    if (entries.length) saveHomeBackgroundPreferences(entries);
}

function scheduleHomeBackgroundZoomSave() {
    window.clearTimeout(homeBackgroundZoomSaveTimer);
    homeBackgroundZoomSaveTimer = window.setTimeout(() => {
        homeBackgroundZoomSaveTimer = 0;
        saveHomeBackgroundPreferences([['home-background-zoom', getHomeBackgroundZoom()]]);
    }, 250);
}

function zoomHomeBackgroundPositionPreview(event) {
    const background = document.getElementById('home-bg');
    if (!background || getComputedStyle(background, '::before').backgroundImage === 'none') return;

    event.preventDefault();
    const currentZoom = getHomeBackgroundZoom();
    const nextZoom = Math.round(Math.min(3, Math.max(1, currentZoom * Math.exp(-event.deltaY * 0.001))) * 100) / 100;
    if (nextZoom === currentZoom) return;
    setHomeBackgroundZoom(nextZoom);
    scheduleHomeBackgroundZoomSave();
}

function initHomeBackgroundPositionPreview() {
    const preview = document.getElementById('home-background-position-preview');
    if (preview) {
        preview.addEventListener('pointerdown', startHomeBackgroundPositionDrag);
        preview.addEventListener('pointermove', moveHomeBackgroundPositionDrag);
        preview.addEventListener('pointerup', finishHomeBackgroundPositionDrag);
        preview.addEventListener('pointercancel', finishHomeBackgroundPositionDrag);
        preview.addEventListener('wheel', zoomHomeBackgroundPositionPreview, { passive: false });
    }
    document.getElementById('home-background-preview-toggle')?.addEventListener('click', toggleHomeBackgroundPreviewExpansion);
    resizeHomeBackgroundPositionPreview();
    window.addEventListener('resize', resizeHomeBackgroundPositionPreview);
}

function updateHomeAccentColor(event) {
    const color = event.target.value;
    const match = /^#([0-9a-f]{6})$/i.exec(color);
    if (!match) {
        showHomeBackgroundStatus('Seleziona un colore valido per gli accenti.');
        return;
    }

    const channels = match[1].match(/.{2}/g).map(channel => parseInt(channel, 16));
    const root = document.documentElement;
    const softChannels = channels.map(channel => Math.round(channel * 0.18 + 255 * 0.82));
    const luminance = (channels[0] * 299 + channels[1] * 587 + channels[2] * 114) / 1000;
    root.style.setProperty('--theme-accent', color);
    root.style.setProperty('--theme-accent-rgb', channels.join(', '));
    root.style.setProperty('--theme-accent-soft', `rgb(${softChannels.join(', ')})`);
    root.style.setProperty('--theme-accent-contrast', luminance > 155 ? '#1c1817' : '#F0F0EB');
    const colorValue = document.getElementById('home-accent-color-value');
    if (colorValue) colorValue.textContent = color.toUpperCase();
    document.querySelectorAll('[data-home-accent-preset]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.homeAccentPreset.toLowerCase() === color.toLowerCase()));
    });
}

function setHomeAccentColor(color) {
    const input = document.getElementById('home-accent-color');
    if (!input || !/^#[0-9a-f]{6}$/i.test(color)) return;
    hideHomeAccentPresetEditors();
    input.value = color;
    updateHomeAccentColor({ target: input });
    saveHomeBackgroundSetting({ target: input }, 'home-accent-color');
}

function updateHomeAccentPreset(event, index) {
    const color = event.target.value;
    if (!/^#[0-9a-f]{6}$/i.test(color)) return;

    const presetButton = document.querySelector(`[data-home-accent-preset-index="${index}"]`);
    if (!presetButton) return;

    const previousColor = presetButton.dataset.homeAccentPreset;
    presetButton.dataset.homeAccentPreset = color;
    const swatch = presetButton.querySelector('[data-home-accent-swatch]');
    if (swatch) swatch.style.backgroundColor = color;

    const entries = [[`home-accent-preset-${index}`, color]];
    const accentInput = document.getElementById('home-accent-color');
    if (accentInput && accentInput.value.toLowerCase() === previousColor.toLowerCase()) {
        accentInput.value = color;
        updateHomeAccentColor({ target: accentInput });
        entries.push(['home-accent-color', color]);
    }
    hideHomeAccentPresetEditors();
    saveHomeBackgroundPreferences(entries);
}

async function saveHomeBackgroundPreferences(entries) {
    let database;
    try {
        database = await openHomeBackgroundDatabase();
        await new Promise((resolve, reject) => {
            const transaction = database.transaction('preferences', 'readwrite');
            const store = transaction.objectStore('preferences');
            entries.forEach(([key, value]) => store.put(value, key));
            transaction.oncomplete = resolve;
            transaction.onerror = () => reject(new Error('Non c’è spazio disponibile per salvare le impostazioni dello sfondo.'));
            transaction.onabort = () => reject(new Error('Non è stato possibile salvare le impostazioni dello sfondo.'));
        });
        showHomeBackgroundStatus('');
        return true;
    } catch (error) {
        showHomeBackgroundStatus(error.message || 'Non è stato possibile salvare le impostazioni dello sfondo.');
        return false;
    } finally {
        database?.close();
    }
}

async function saveHomeBackgroundSetting(event, key) {
    const isColor = event.target.type === 'color';
    const value = isColor ? event.target.value : Number(event.target.value);
    if (isColor ? !/^#[0-9a-f]{6}$/i.test(value) : !Number.isFinite(value)) return false;
    return saveHomeBackgroundPreferences([[key, value]]);
}

async function resetHomeAppearanceSettings() {
    const defaults = [
        ['home-accent-color', '#526678'],
        ['home-background-blur', 2],
        ['home-background-brightness', 100],
        ['home-background-position-x', 50],
        ['home-background-position-y', 50],
        ['home-background-zoom', 1]
    ];
    if (!await saveHomeBackgroundPreferences(defaults)) return;

    const colorInput = document.getElementById('home-accent-color');
    if (colorInput) {
        colorInput.value = '#526678';
        updateHomeAccentColor({ target: colorInput });
    }

    const controls = [
        ['home-background-blur', '2', updateHomeBackgroundBlur],
        ['home-background-brightness', '100', updateHomeBackgroundBrightness]
    ];
    controls.forEach(([id, value, update]) => {
        const input = document.getElementById(id);
        if (!input) return;
        input.value = value;
        update({ target: input });
    });
    setHomeBackgroundPosition(50, 50);
    setHomeBackgroundZoom(1);
    showHomeBackgroundStatus('Regolazioni ripristinate', 'bottom');
}

function openHomeBackgroundDatabase() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            reject(new Error('Il salvataggio degli sfondi non è supportato da questo browser.'));
            return;
        }

        const request = window.indexedDB.open('lifehub-settings', 1);
        request.onupgradeneeded = () => {
            const database = request.result;
            if (!database.objectStoreNames.contains('preferences')) {
                database.createObjectStore('preferences');
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(new Error('Impossibile aprire l’archivio degli sfondi.'));
    });
}

async function loadHomeBackground() {
    let database;
    try {
        database = await openHomeBackgroundDatabase();
        const preferences = await new Promise((resolve, reject) => {
            const transaction = database.transaction('preferences', 'readonly');
            const store = transaction.objectStore('preferences');
            const keys = [
                'home-background',
                'home-accent-color',
                'home-background-tint',
                'home-accent-preset-0',
                'home-accent-preset-1',
                'home-accent-preset-2',
                'home-accent-preset-3',
                'home-background-blur',
                'home-background-brightness',
                'home-background-position-x',
                'home-background-position-y',
                'home-background-zoom'
            ];
            const result = {};
            let completedRequests = 0;
            keys.forEach(key => {
                const request = store.get(key);
                request.onsuccess = () => {
                    result[key] = request.result;
                    completedRequests += 1;
                    if (completedRequests === keys.length) resolve(result);
                };
                request.onerror = () => reject(new Error('Impossibile leggere le impostazioni dello sfondo.'));
            });
            transaction.onabort = () => reject(new Error('Impossibile leggere lo sfondo salvato.'));
        });
        if (typeof preferences['home-background'] === 'string') {
            document.getElementById('home-bg')?.style.setProperty('--home-background-image', `url("${preferences['home-background']}")`);
        }
        document.querySelectorAll('[data-home-accent-preset-index]').forEach(presetButton => {
            const index = presetButton.dataset.homeAccentPresetIndex;
            const color = preferences[`home-accent-preset-${index}`];
            if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return;
            presetButton.dataset.homeAccentPreset = color;
            const swatch = presetButton.querySelector('[data-home-accent-swatch]');
            if (swatch) swatch.style.backgroundColor = color;
            const colorInput = document.getElementById(`home-accent-preset-color-${index}`);
            if (colorInput) colorInput.value = color;
        });
        const accentInput = document.getElementById('home-accent-color');
        const savedAccentColor = preferences['home-accent-color'] || preferences['home-background-tint'];
        if (accentInput && typeof savedAccentColor === 'string' && /^#[0-9a-f]{6}$/i.test(savedAccentColor)) {
            accentInput.value = savedAccentColor;
        }
        if (accentInput) updateHomeAccentColor({ target: accentInput });
        const settings = [
            { key: 'home-background-blur', min: 0, max: 20, update: updateHomeBackgroundBlur },
            { key: 'home-background-brightness', min: 50, max: 150, update: updateHomeBackgroundBrightness }
        ];
        settings.forEach(({ key, min, max, update }) => {
            const value = preferences[key];
            const slider = document.getElementById(key);
            if (slider && Number.isFinite(value) && value >= min && value <= max) {
                slider.value = String(value);
                update({ target: slider });
            }
        });
        const positionX = preferences['home-background-position-x'];
        const positionY = preferences['home-background-position-y'];
        setHomeBackgroundPosition(
            Number.isFinite(positionX) && positionX >= 0 && positionX <= 100 ? positionX : 50,
            Number.isFinite(positionY) && positionY >= 0 && positionY <= 100 ? positionY : 50
        );
        const zoom = preferences['home-background-zoom'];
        setHomeBackgroundZoom(Number.isFinite(zoom) && zoom >= 1 && zoom <= 3 ? zoom : 1);
    } catch (error) {
        showHomeBackgroundStatus(error.message || 'Impossibile caricare lo sfondo salvato.');
    } finally {
        database?.close();
    }
}

async function handleHomeBackgroundChange(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    showHomeBackgroundStatus('');
    let database;
    try {
        if (!file.type.startsWith('image/')) {
            throw new Error('Scegli un file immagine valido.');
        }
        const image = await resizeImageFile(file);
        database = await openHomeBackgroundDatabase();
        await new Promise((resolve, reject) => {
            const transaction = database.transaction('preferences', 'readwrite');
            const store = transaction.objectStore('preferences');
            store.put(image, 'home-background');
            store.put(50, 'home-background-position-x');
            store.put(50, 'home-background-position-y');
            store.put(1, 'home-background-zoom');
            transaction.oncomplete = resolve;
            transaction.onerror = () => reject(new Error('Non c’è spazio disponibile per salvare lo sfondo.'));
            transaction.onabort = () => reject(new Error('Non è stato possibile salvare lo sfondo.'));
        });
        document.getElementById('home-bg')?.style.setProperty('--home-background-image', `url("${image}")`);
        setHomeBackgroundPosition(50, 50);
        setHomeBackgroundZoom(1);
        updateHomeBackgroundPositionPreview();
    } catch (error) {
        showHomeBackgroundStatus(error.message || 'Non è stato possibile cambiare lo sfondo.');
    } finally {
        database?.close();
        input.value = '';
    }
}

function getHomeImageStorageKey(slot) {
    return `lifehub_home_image_${slot}`;
}

function showHomeImageStatus(slot, message) {
    const status = document.getElementById(`home-image-status-${slot}`);
    if (!status) return;
    status.innerText = message;
    status.classList.toggle('hidden', !message);
}

function renderHomeImage(slot) {
    const preview = document.getElementById(`home-image-preview-${slot}`);
    const viewButton = document.getElementById(`home-image-view-${slot}`);
    const addButton = document.getElementById(`home-image-add-${slot}`);
    const removeButton = document.getElementById(`home-image-remove-${slot}`);
    if (!preview || !viewButton || !addButton || !removeButton) return;

    let image;
    try {
        image = localStorage.getItem(getHomeImageStorageKey(slot));
    } catch (error) {
        showHomeImageStatus(slot, 'Impossibile caricare la foto salvata.');
        return;
    }

    if (image) {
        preview.src = image;
        viewButton.classList.remove('hidden');
        addButton.classList.add('hidden');
        removeButton.classList.remove('hidden');
    } else {
        preview.removeAttribute('src');
        viewButton.classList.add('hidden');
        addButton.classList.remove('hidden');
        removeButton.classList.add('hidden');
    }
}

function initHomeImages() {
    renderHomeImage(2);
}

async function handleHomeImageUpload(event, slot) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    showHomeImageStatus(slot, '');
    try {
        if (!file.type.startsWith('image/')) {
            throw new Error('Seleziona un file immagine valido.');
        }
        const image = await resizeImageFile(file);
        localStorage.setItem(getHomeImageStorageKey(slot), image);
        renderHomeImage(slot);
    } catch (error) {
        showHomeImageStatus(slot, error.message || 'Impossibile salvare questa immagine.');
    } finally {
        input.value = '';
    }
}

function removeHomeImage(slot) {
    try {
        localStorage.removeItem(getHomeImageStorageKey(slot));
        showHomeImageStatus(slot, '');
        renderHomeImage(slot);
    } catch (error) {
        showHomeImageStatus(slot, 'Impossibile rimuovere la foto.');
    }
}

const weightStorageKey = 'lifehub_weight_history';
let weightEntries = null;
let weightEditingDate = null;

function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function isValidWeightDate(date) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const [year, month, day] = date.split('-').map(Number);
    const parsedDate = new Date(Date.UTC(year, month - 1, day));
    return parsedDate.getUTCFullYear() === year
        && parsedDate.getUTCMonth() === month - 1
        && parsedDate.getUTCDate() === day;
}

function showWeightTrackerStatus(message) {
    const status = document.getElementById('weight-tracker-status');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('hidden', !message);
}

function loadWeightEntries() {
    try {
        const saved = localStorage.getItem(weightStorageKey);
        if (!saved) return [];
        const entries = JSON.parse(saved);
        if (!Array.isArray(entries) || entries.some(entry =>
            !entry
            || !isValidWeightDate(entry.date)
            || !Number.isFinite(entry.kg)
            || entry.kg <= 0
            || entry.kg > 999.9
        )) {
            throw new Error('Dati dello storico del peso non validi.');
        }
        return [...entries].sort((first, second) => first.date.localeCompare(second.date));
    } catch (error) {
        showWeightTrackerStatus(error.message || 'Impossibile caricare lo storico del peso.');
        return [];
    }
}

function saveWeightEntries(entries) {
    try {
        localStorage.setItem(weightStorageKey, JSON.stringify(entries));
        showWeightTrackerStatus('');
        return true;
    } catch (error) {
        showWeightTrackerStatus('Impossibile salvare le misurazioni. Controlla lo spazio disponibile.');
        return false;
    }
}

function initWeightTracker() {
    if (!weightEntries) weightEntries = loadWeightEntries();
    const dateInput = document.getElementById('weight-entry-date');
    if (dateInput) {
        dateInput.max = getLocalDateKey();
        if (!dateInput.value) dateInput.value = getLocalDateKey();
    }
    renderWeightTracker();
}

function cancelWeightEdit() {
    weightEditingDate = null;
    document.getElementById('weight-entry-form')?.reset();
    const dateInput = document.getElementById('weight-entry-date');
    if (dateInput) dateInput.value = getLocalDateKey();
    const submitButton = document.getElementById('weight-entry-submit');
    if (submitButton) submitButton.innerHTML = '<i class="fa-solid fa-plus mr-1" aria-hidden="true"></i> Salva';
    document.getElementById('weight-entry-cancel')?.classList.add('hidden');
}

function saveWeightEntry(event) {
    event.preventDefault();
    const dateInput = document.getElementById('weight-entry-date');
    const kgInput = document.getElementById('weight-entry-kg');
    const date = dateInput?.value;
    const kg = Number(kgInput?.value);
    if (!dateInput || !kgInput || !isValidWeightDate(date) || date > getLocalDateKey() || !Number.isFinite(kg) || kg < 0.1 || kg > 999.9) {
        showWeightTrackerStatus('Inserisci una data valida e un peso compreso tra 0,1 e 999,9 kg.');
        return;
    }

    if (!weightEntries) weightEntries = loadWeightEntries();
    const updatedEntries = weightEntries.filter(entry => entry.date !== date && entry.date !== weightEditingDate);
    updatedEntries.push({ date, kg });
    updatedEntries.sort((first, second) => first.date.localeCompare(second.date));
    if (!saveWeightEntries(updatedEntries)) return;

    weightEntries = updatedEntries;
    cancelWeightEdit();
    renderWeightTracker();
}

function editWeightEntry(date) {
    const entry = weightEntries?.find(item => item.date === date);
    if (!entry) return;
    weightEditingDate = date;
    document.getElementById('weight-entry-date').value = entry.date;
    document.getElementById('weight-entry-kg').value = entry.kg;
    document.getElementById('weight-entry-submit').innerHTML = '<i class="fa-solid fa-check mr-1" aria-hidden="true"></i> Aggiorna';
    document.getElementById('weight-entry-cancel').classList.remove('hidden');
    document.getElementById('weight-entry-kg').focus();
}

function deleteWeightEntry(date) {
    const entry = weightEntries?.find(item => item.date === date);
    if (!entry || !window.confirm(`Vuoi eliminare la misurazione del ${new Date(`${date}T00:00:00`).toLocaleDateString('it-IT')}?`)) return;
    const updatedEntries = weightEntries.filter(item => item.date !== date);
    if (!saveWeightEntries(updatedEntries)) return;
    weightEntries = updatedEntries;
    if (weightEditingDate === date) cancelWeightEdit();
    renderWeightTracker();
}

function createWeightChartElement(tag, attributes = {}) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    return element;
}

function renderWeightChart(entries) {
    const chart = document.getElementById('weight-chart');
    const emptyMessage = document.getElementById('weight-chart-empty');
    if (!chart || !emptyMessage) return;
    chart.replaceChildren();
    if (!entries.length) {
        chart.classList.add('hidden');
        emptyMessage.classList.remove('hidden');
        return;
    }
    chart.classList.remove('hidden');
    emptyMessage.classList.add('hidden');

    const width = 420;
    const height = 420;
    const margins = { top: 34, right: 28, bottom: 70, left: 78 };
    const plotWidth = width - margins.left - margins.right;
    const plotHeight = height - margins.top - margins.bottom;
    const firstDate = new Date(`${entries[0].date}T00:00:00`);
    const lastDate = new Date(`${entries[entries.length - 1].date}T00:00:00`);
    const dateSpan = lastDate.getTime() - firstDate.getTime();
    const lowerWeight = 70;
    const upperWeight = 85;
    const xForDate = date => margins.left + (dateSpan ? (new Date(`${date}T00:00:00`).getTime() - firstDate.getTime()) / dateSpan * plotWidth : plotWidth / 2);
    const yForWeight = kg => margins.top + (upperWeight - kg) / (upperWeight - lowerWeight) * plotHeight;

    for (let value = upperWeight; value >= lowerWeight; value -= 5) {
        const y = yForWeight(value);
        chart.append(
            createWeightChartElement('line', { x1: margins.left, y1: y, x2: width - margins.right, y2: y, stroke: '#454545', 'stroke-opacity': 0.55, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }),
            createWeightChartElement('text', { x: 4, y: y + 4, fill: '#000000', 'font-size': 12, 'text-anchor': 'start' })
        );
        chart.lastElementChild.textContent = `${value.toLocaleString('it-IT', { maximumFractionDigits: 1 })} kg`;
    }

    const dateTicks = [...new Set([0, Math.floor((entries.length - 1) / 2), entries.length - 1])].map(index => entries[index]);
    dateTicks.forEach(entry => {
        const text = createWeightChartElement('text', { x: xForDate(entry.date), y: height - 40, fill: '#000000', 'font-size': 15, 'text-anchor': 'middle' });
        text.textContent = new Date(`${entry.date}T00:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
        chart.append(text);
    });

    const points = entries.map(entry => `${xForDate(entry.date)},${yForWeight(entry.kg)}`);
    chart.append(createWeightChartElement('polyline', {
        points: points.join(' '),
        fill: 'none',
        stroke: '#92949A',
        'stroke-width': 4,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
    }));
    entries.forEach(entry => {
        const x = xForDate(entry.date);
        const y = yForWeight(entry.kg);
        const point = createWeightChartElement('circle', {
            cx: x,
            cy: y,
            r: 7,
            fill: '#000000',
            tabindex: 0,
            role: 'button',
            'aria-label': `${new Date(`${entry.date}T00:00:00`).toLocaleDateString('it-IT')}: ${entry.kg.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`,
            style: 'cursor: pointer'
        });
        point.append(createWeightChartElement('title'));
        point.firstElementChild.textContent = `${new Date(`${entry.date}T00:00:00`).toLocaleDateString('it-IT')}: ${entry.kg.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`;
        const showWeight = () => {
            chart.querySelector('[data-weight-tooltip="true"]')?.remove();

            const label = `${entry.kg.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`;
            const tooltipWidth = label.length * 8 + 16;
            const tooltipHeight = 28;
            const tooltipX = Math.max(4, Math.min(x - tooltipWidth / 2, width - tooltipWidth - 4));
            const tooltipY = Math.max(4, Math.min(y - tooltipHeight - 10, height - tooltipHeight - 4));
            const tooltip = createWeightChartElement('g', { 'data-weight-tooltip': 'true', 'pointer-events': 'none' });
            tooltip.append(
                createWeightChartElement('rect', {
                    x: tooltipX,
                    y: tooltipY,
                    width: tooltipWidth,
                    height: tooltipHeight,
                    rx: 7,
                    fill: '#f3d5b5'
                }),
                createWeightChartElement('text', {
                    x: tooltipX + tooltipWidth / 2,
                    y: tooltipY + 19,
                    fill: '#1c1817',
                    'font-size': 13,
                    'font-weight': 700,
                    'text-anchor': 'middle'
                })
            );
            tooltip.lastElementChild.textContent = label;
            chart.append(tooltip);
        };
        point.addEventListener('click', showWeight);
        point.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                showWeight();
            }
        });
        chart.append(point);
    });
}

function renderWeightTracker() {
    const list = document.getElementById('weight-history-list');
    const emptyMessage = document.getElementById('weight-history-empty');
    if (!list || !emptyMessage || !weightEntries) return;

    const chartEmptyMessage = document.getElementById('weight-chart-empty');
    if (chartEmptyMessage) {
        chartEmptyMessage.textContent = 'Aggiungi una misurazione per vedere il grafico.';
    }
    renderWeightChart(weightEntries);

    list.replaceChildren();
    emptyMessage.classList.toggle('hidden', weightEntries.length > 0);
    [...weightEntries].reverse().forEach(entry => {
        const item = document.createElement('li');
        item.className = 'weight-history-entry flex items-center justify-between gap-3 rounded-xl border border-[#e2b4bd]/15 bg-[#1c1817]/30 p-3';
        const detail = document.createElement('div');
        detail.className = 'min-w-0';
        const date = document.createElement('p');
        date.className = 'text-xs text-[#c7b3a6]';
        date.textContent = new Date(`${entry.date}T00:00:00`).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
        const value = document.createElement('p');
        value.className = 'font-cloud text-base font-bold text-[#f3d5b5]';
        value.textContent = `${entry.kg.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`;
        detail.append(date, value);

        const actions = document.createElement('div');
        actions.className = 'flex shrink-0 gap-1';
        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'flex h-9 w-9 items-center justify-center rounded-full bg-[#e0a98b]/10 text-[#e0a98b] active:scale-95';
        editButton.setAttribute('aria-label', `Modifica misurazione del ${date.textContent}`);
        editButton.innerHTML = '<i class="fa-solid fa-pen" aria-hidden="true"></i>';
        editButton.addEventListener('click', () => editWeightEntry(entry.date));
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'flex h-9 w-9 items-center justify-center rounded-full bg-[#e2b4bd]/10 text-[#e8c2ca] active:scale-95';
        deleteButton.setAttribute('aria-label', `Elimina misurazione del ${date.textContent}`);
        deleteButton.innerHTML = '<i class="fa-solid fa-trash-can" aria-hidden="true"></i>';
        deleteButton.addEventListener('click', () => deleteWeightEntry(entry.date));
        actions.append(editButton, deleteButton);
        item.append(detail, actions);
        list.append(item);
    });
}

const mealPlanDays = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
const mealPlanStorageKey = 'lifehub_meal_plan';
let mealPlanState = null;
const workoutDays = ['Lower 1', 'Upper 1', 'Lower 2', 'Upper 2'];
const workoutPlanStorageKey = 'lifehub_workout_plan';
let workoutPlanState = null;
let workoutZoomPlaceholder = null;
let workoutZoomTrigger = null;

function removeWorkoutBullets(value) {
    return value.split('\n').map(line => line.replace(/^\s*•\s?/, '')).join('\n');
}

function workoutLines(value) {
    return removeWorkoutBullets(value).split('\n');
}

function openWorkoutQuadrant(quadrant, trigger) {
    const modal = document.getElementById('workout-zoom-modal');
    const content = document.getElementById('workout-zoom-content');
    if (!modal || !content || workoutZoomPlaceholder) return;

    workoutZoomPlaceholder = document.createComment('workout-quadrant-placeholder');
    quadrant.before(workoutZoomPlaceholder);
    workoutZoomTrigger = trigger;
    quadrant.classList.add('workout-quadrant-expanded');
    content.append(quadrant);
    modal.setAttribute('aria-label', `${quadrant.querySelector('h3')?.textContent || 'Allenamento'} ingrandito`);
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
    quadrant.focus();
}

function closeWorkoutZoom() {
    const modal = document.getElementById('workout-zoom-modal');
    const quadrant = document.querySelector('#workout-zoom-content .workout-quadrant-expanded');
    if (!modal || !workoutZoomPlaceholder || !quadrant) return;

    quadrant.classList.remove('workout-quadrant-expanded');
    workoutZoomPlaceholder.replaceWith(quadrant);
    workoutZoomPlaceholder = null;
    modal.style.display = 'none';
    modal.classList.add('hidden');
    workoutZoomTrigger?.focus();
    workoutZoomTrigger = null;
}

function initWorkoutPlanner() {
    const panels = document.getElementById('workout-day-panels');
    if (!panels) return;

    if (!workoutPlanState) {
        workoutPlanState = Object.fromEntries(workoutDays.map(day => [day, { exercises: [], repetitions: [], rowCount: 8 }]));
        try {
            const saved = localStorage.getItem(workoutPlanStorageKey);
            if (saved) {
                const data = JSON.parse(saved);
                if (!data || typeof data !== 'object' || Array.isArray(data)) {
                    throw new Error('Dati del programma di allenamento non validi.');
                }
                workoutDays.forEach(day => {
                    if (typeof data[day] === 'string') {
                        workoutPlanState[day].exercises = workoutLines(data[day]);
                    } else if (Array.isArray(data[day])) {
                        workoutPlanState[day].exercises = data[day].map(value => typeof value === 'string' ? value : '');
                    } else if (data[day] && typeof data[day] === 'object') {
                        if (typeof data[day].exercises === 'string') {
                            workoutPlanState[day].exercises = workoutLines(data[day].exercises);
                        } else if (Array.isArray(data[day].exercises)) {
                            workoutPlanState[day].exercises = data[day].exercises.map(value => typeof value === 'string' ? value : '');
                        }
                        if (typeof data[day].repetitions === 'string') {
                            workoutPlanState[day].repetitions = workoutLines(data[day].repetitions);
                        } else if (Array.isArray(data[day].repetitions)) {
                            workoutPlanState[day].repetitions = data[day].repetitions.map(value => typeof value === 'string' ? value : '');
                        }
                        if (Number.isInteger(data[day].rowCount)) {
                            workoutPlanState[day].rowCount = Math.max(
                                8,
                                data[day].rowCount,
                                workoutPlanState[day].exercises.length,
                                workoutPlanState[day].repetitions.length
                            );
                        } else {
                            workoutPlanState[day].rowCount = Math.max(
                                8,
                                workoutPlanState[day].exercises.length + 1,
                                workoutPlanState[day].repetitions.length + 1
                            );
                        }
                    }
                });
            }
        } catch (error) {
            showWorkoutPlanStatus(error.message || 'Impossibile caricare il programma di allenamento.');
        }
    }

    if (!panels.childElementCount) {
        workoutDays.forEach(day => {
            const quadrant = document.createElement('section');
            quadrant.className = 'workout-quadrant min-w-0 space-y-1.5 rounded-xl p-2 sm:space-y-2 sm:p-3';
            quadrant.tabIndex = -1;

            const heading = document.createElement('h3');
            heading.className = 'text-sm font-semibold';
            heading.textContent = day;

            const expandButton = document.createElement('button');
            expandButton.type = 'button';
            expandButton.className = 'workout-expand-button flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#526678] transition-colors hover:bg-[#526678]/10 active:scale-95';
            expandButton.setAttribute('aria-label', `Ingrandisci ${day}`);
            expandButton.title = `Ingrandisci ${day}`;
            expandButton.innerHTML = '<i class="fa-solid fa-up-right-and-down-left-from-center text-[10px]" aria-hidden="true"></i>';
            expandButton.addEventListener('click', () => openWorkoutQuadrant(quadrant, expandButton));

            const headingRow = document.createElement('div');
            headingRow.className = 'flex items-center justify-between gap-1';
            headingRow.append(heading, expandButton);

            const exerciseArea = document.createElement('div');
            exerciseArea.className = 'workout-exercise-area workout-split-fields cozy-input overflow-hidden rounded-lg';
            const rows = document.createElement('div');
            rows.className = 'workout-exercise-rows';
            exerciseArea.append(rows);
            renderWorkoutRows(day, rows);

            quadrant.classList.add('cursor-zoom-in');
            quadrant.addEventListener('click', event => {
                if (event.target.closest('input, button, textarea, select, a')) return;
                openWorkoutQuadrant(quadrant, expandButton);
            });
            quadrant.append(headingRow, exerciseArea);
            panels.append(quadrant);
        });
    } else {
        workoutDays.forEach((day, index) => {
            const rows = panels.children[index]?.querySelector('.workout-exercise-rows');
            if (!rows) return;
            renderWorkoutRows(day, rows);
        });
    }
}

function renderWorkoutRows(day, container) {
    const saved = workoutPlanState[day];
    const rowCount = Math.max(8, saved.rowCount, saved.exercises.length, saved.repetitions.length);
    saved.rowCount = rowCount;
    container.replaceChildren();

    for (let index = 0; index < rowCount; index += 1) {
        const row = document.createElement('div');
        row.className = 'workout-exercise-row grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)]';

        const exercise = document.createElement('input');
        exercise.type = 'text';
        exercise.maxLength = 160;
        exercise.className = 'workout-exercise-cell min-w-0';
        exercise.placeholder = '';
        exercise.setAttribute('aria-label', `${day}, esercizio riga ${index + 1}`);
        exercise.value = saved.exercises[index] || '';

        const repetitions = document.createElement('input');
        repetitions.type = 'text';
        repetitions.maxLength = 60;
        repetitions.className = 'workout-exercise-cell workout-repetitions-cell min-w-0';
        repetitions.placeholder = '';
        repetitions.setAttribute('aria-label', `${day}, ripetizioni riga ${index + 1}`);
        repetitions.value = saved.repetitions[index] || '';

        const updateRow = () => {
            saved.exercises[index] = exercise.value;
            saved.repetitions[index] = repetitions.value;
            trimWorkoutRows(saved);
            saveWorkoutDay(day);
        };
        [exercise, repetitions].forEach(input => {
            input.addEventListener('keydown', event => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    const column = input === repetitions ? 1 : 0;
                    if (index === rowCount - 1) {
                        saved.rowCount = rowCount + 1;
                        renderWorkoutRows(day, container);
                        saveWorkoutDay(day);
                    }
                    container.children[index + 1]?.querySelectorAll('input')[column]?.focus();
                }
                if (event.key === 'Backspace' && !input.value) {
                    event.preventDefault();
                    if (index >= 8 && !exercise.value && !repetitions.value) {
                        saved.exercises.splice(index, 1);
                        saved.repetitions.splice(index, 1);
                        saved.rowCount = rowCount - 1;
                        trimWorkoutRows(saved);
                        renderWorkoutRows(day, container);
                        saveWorkoutDay(day);
                    }
                    if (index > 0) {
                        container.children[index - 1]?.querySelectorAll('input')[input === repetitions ? 1 : 0]?.focus();
                    }
                }
            });
        });
        exercise.addEventListener('input', updateRow);
        repetitions.addEventListener('input', updateRow);
        row.append(exercise, repetitions);
        container.append(row);
    }
}

function trimWorkoutRows(dayState) {
    while (dayState.exercises.length > 0 || dayState.repetitions.length > 0) {
        const lastIndex = Math.max(dayState.exercises.length, dayState.repetitions.length) - 1;
        if (dayState.exercises[lastIndex] || dayState.repetitions[lastIndex]) break;
        dayState.exercises.pop();
        dayState.repetitions.pop();
    }
}

function showWorkoutPlanStatus(message) {
    const status = document.getElementById('workout-plan-status');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('hidden', !message);
}

function saveWorkoutDay(day) {
    if (!workoutPlanState || !workoutDays.includes(day)) return;
    try {
        const savedPlan = Object.fromEntries(workoutDays.map(workoutDay => {
            const dayState = workoutPlanState[workoutDay];
            const rowCount = Math.max(dayState.exercises.length, dayState.repetitions.length, dayState.rowCount);
            return [workoutDay, {
                exercises: Array.from({ length: rowCount }, (_, index) => dayState.exercises[index] || ''),
                repetitions: Array.from({ length: rowCount }, (_, index) => dayState.repetitions[index] || ''),
                rowCount: dayState.rowCount
            }];
        }));
        localStorage.setItem(workoutPlanStorageKey, JSON.stringify(savedPlan));
        showWorkoutPlanStatus('');
    } catch (error) {
        showWorkoutPlanStatus('Impossibile salvare il programma di allenamento. Controlla lo spazio disponibile.');
    }
}

function createEmptyMealPlan() {
    const days = {};
    mealPlanDays.forEach((_, index) => {
        days[index] = { lunch: '', dinner: '' };
    });
    return {
        sections: [{ id: 'breakfast', name: 'Colazione', options: [] }],
        days
    };
}

function showMealPlanStatus(message) {
    const status = document.getElementById('meal-plan-status');
    if (!status) return;
    status.innerText = message;
    status.classList.toggle('hidden', !message);
}

function loadMealPlan() {
    const plan = createEmptyMealPlan();
    try {
        const saved = localStorage.getItem(mealPlanStorageKey);
        if (!saved) return plan;
        const data = JSON.parse(saved);
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
            throw new Error('Dati del piano alimentare non validi.');
        }
        const savedSections = Array.isArray(data.sections) ? data.sections : [];
        const getSavedOptions = (id, legacyField) => {
            const section = savedSections.find(item => item && item.id === id);
            const options = section?.options ?? data[legacyField];
            if (Array.isArray(options)) return options.filter(option => typeof option === 'string' && option.trim());
            return typeof options === 'string' && options.trim() ? [options] : [];
        };
        plan.sections[0].options = getSavedOptions('breakfast', 'breakfast');
        savedSections.forEach(section => {
            if (!section || typeof section.id !== 'string' || typeof section.name !== 'string') return;
            if (section.id === 'breakfast') return;
            const options = Array.isArray(section.options)
                ? section.options.filter(option => typeof option === 'string' && option.trim())
                : [];
            plan.sections.push({ id: section.id, name: section.name, options });
        });
        if (!savedSections.some(section => section?.id === 'snacks')) {
            const legacySnacks = getSavedOptions('snacks', 'snacks');
            if (legacySnacks.length) {
                plan.sections.push({ id: 'snacks', name: 'Merende', options: legacySnacks });
            }
        }
        mealPlanDays.forEach((_, index) => {
            const day = data.days?.[index];
            if (typeof day === 'string') {
                plan.days[index].lunch = day;
            } else if (day && typeof day === 'object') {
                if (typeof day.meal === 'string') {
                    plan.days[index].lunch = day.meal;
                } else {
                    if (typeof day.lunch === 'string') plan.days[index].lunch = day.lunch;
                    if (typeof day.dinner === 'string') plan.days[index].dinner = day.dinner;
                }
            }
        });
        return plan;
    } catch (error) {
        showMealPlanStatus(error.message || 'Impossibile caricare il piano alimentare salvato.');
        return plan;
    }
}

function initMealPlanner() {
    if (!mealPlanState) mealPlanState = loadMealPlan();
    renderMealSections();
    mealPlanDays.forEach((_, index) => {
        ['lunch', 'dinner'].forEach(meal => {
            const textarea = document.getElementById(`meal-plan-day-${index}-${meal}`);
            textarea.value = mealPlanState.days[index][meal];
            setupMealBulletInput(textarea, index, meal);
            resizeMealTextarea(textarea);
        });
    });
    renderMealDayTabs();
    selectMealPlanDay((new Date().getDay() + 6) % mealPlanDays.length);
}

function renderMealDayTabs() {
    const tabs = document.getElementById('meal-plan-day-tabs');
    if (!tabs || tabs.childElementCount) return;
    const panels = document.querySelectorAll('#sec-alimentazione .meal-day-panel');
    const todayIndex = (new Date().getDay() + 6) % mealPlanDays.length;
    mealPlanDays.forEach((day, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'meal-day-tab rounded-lg px-1.5 py-2 text-[10px] font-semibold active:scale-95';
        button.textContent = day.slice(0, 3);
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-label', day);
        button.setAttribute('aria-controls', `meal-plan-day-panel-${index}`);
        button.setAttribute('data-is-today', String(index === todayIndex));
        button.addEventListener('click', () => selectMealPlanDay(index));
        tabs.append(button);

        const panel = panels[index];
        if (panel) {
            panel.id = `meal-plan-day-panel-${index}`;
            panel.setAttribute('role', 'tabpanel');
            panel.setAttribute('aria-label', day);
        }
    });
}

function selectMealPlanDay(selectedIndex) {
    const tabs = document.querySelectorAll('#meal-plan-day-tabs [role="tab"]');
    const panels = document.querySelectorAll('#sec-alimentazione .meal-day-panel');
    tabs.forEach((tab, index) => {
        const selected = index === selectedIndex;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel, index) => {
        const selected = index === selectedIndex;
        panel.hidden = !selected;
        panel.open = selected;
    });
}

function resizeMealTextarea(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight + 2}px`;
}

function setupMealBulletInput(textarea, dayIndex, meal) {
    if (textarea.dataset.mealBulletsReady) return;
    textarea.dataset.mealBulletsReady = 'true';

    textarea.addEventListener('input', () => {
        if (textarea.value && !textarea.value.startsWith('• ')) {
            const selectionStart = textarea.selectionStart;
            const selectionEnd = textarea.selectionEnd;
            textarea.value = `• ${textarea.value}`;
            textarea.setSelectionRange(selectionStart + 2, selectionEnd + 2);
        }
        resizeMealTextarea(textarea);
        updateMealPlanDay(dayIndex, meal, textarea.value);
    });

    textarea.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            if (textarea.value) {
                textarea.setRangeText('\n• ', textarea.selectionStart, textarea.selectionEnd, 'end');
            } else {
                textarea.value = '• ';
                textarea.setSelectionRange(textarea.value.length, textarea.value.length);
            }
            resizeMealTextarea(textarea);
            updateMealPlanDay(dayIndex, meal, textarea.value);
        } else if (event.key === 'Backspace' && textarea.selectionStart === textarea.selectionEnd) {
            const lineStart = textarea.value.lastIndexOf('\n', textarea.selectionStart - 1) + 1;
            if (textarea.value.startsWith('• ', lineStart) && textarea.selectionStart >= lineStart && textarea.selectionStart <= lineStart + 2) {
                event.preventDefault();
                const nextLineStart = textarea.value.indexOf('\n', lineStart);
                const lineEnd = nextLineStart === -1 ? textarea.value.length : nextLineStart;
                const isEmptyBulletLine = textarea.value.slice(lineStart + 2, lineEnd).length === 0;
                if (isEmptyBulletLine) {
                    if (lineStart > 0) {
                        textarea.setRangeText('', lineStart - 1, lineStart + 2, 'start');
                    } else {
                        textarea.value = '';
                        textarea.setSelectionRange(0, 0);
                    }
                }
                resizeMealTextarea(textarea);
                updateMealPlanDay(dayIndex, meal, textarea.value);
            }
        }
    });
}

function saveMealPlan() {
    try {
        localStorage.setItem(mealPlanStorageKey, JSON.stringify(mealPlanState));
        showMealPlanStatus('');
        return true;
    } catch (error) {
        showMealPlanStatus('Impossibile salvare il piano alimentare. Controlla lo spazio disponibile.');
        return false;
    }
}

function renderMealSections() {
    const container = document.getElementById('meal-plan-sections');
    if (!container || !mealPlanState) return;
    container.replaceChildren();
    mealPlanState.sections.forEach(section => {
        const block = document.createElement('section');
        block.className = 'space-y-2.5 border-b border-[#e2b4bd]/15 pb-3 last:border-b-0 last:pb-0';

        const headingRow = document.createElement('div');
        headingRow.className = 'flex items-center justify-between gap-2';
        const heading = document.createElement('h3');
        heading.className = 'font-cloud text-base font-bold text-[#e8c2ca]';
        heading.textContent = section.name;
        headingRow.append(heading);

        if (section.id !== 'breakfast') {
            const removeSectionButton = document.createElement('button');
            removeSectionButton.type = 'button';
            removeSectionButton.className = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e2b4bd]/10 text-[10px] text-[#e8c2ca] active:scale-95';
            removeSectionButton.setAttribute('aria-label', `Rimuovi sezione ${section.name}`);
            removeSectionButton.title = 'Rimuovi sezione';
            removeSectionButton.innerHTML = '<i class="fa-solid fa-trash-can" aria-hidden="true"></i>';
            removeSectionButton.addEventListener('click', () => removeMealSection(section.id));
            headingRow.append(removeSectionButton);
        }
        block.append(headingRow);

        const list = document.createElement('ul');
        list.className = 'space-y-1.5';
        section.options.forEach((option, index) => {
        const item = document.createElement('li');
        item.className = 'meal-option-item flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5';

        const content = document.createElement('span');
        content.className = 'flex min-w-0 flex-1 items-baseline gap-2';

        const marker = document.createElement('span');
        marker.className = 'h-1.5 w-1.5 shrink-0 rounded-full bg-[#66686d]';
        marker.setAttribute('aria-hidden', 'true');

        const text = document.createElement('span');
        text.className = 'meal-option-text min-w-0 whitespace-pre-wrap break-words text-xs';
        text.textContent = option;
        content.append(marker, text);

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] text-[#9c8a80] transition-colors hover:text-[#e8c2ca] active:scale-95';
        removeButton.setAttribute('aria-label', `Rimuovi opzione da ${section.name}: ${option}`);
        removeButton.title = 'Rimuovi opzione';
        removeButton.innerHTML = '<i class="fa-solid fa-trash-can" aria-hidden="true"></i>';
        removeButton.addEventListener('click', () => removeMealOption(section.id, index));

        item.append(content, removeButton);
        list.append(item);
        });
        block.append(list);

        const form = document.createElement('form');
        form.className = 'flex gap-2';
        form.addEventListener('submit', event => addMealOption(event, section.id));
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 200;
        input.placeholder = `Aggiungi un’opzione per ${section.name.toLocaleLowerCase('it-IT')}`;
        input.setAttribute('aria-label', `Nuova opzione per ${section.name}`);
        input.className = 'meal-form-input cozy-input min-w-0 flex-1 text-[10px] text-[#f7f0eb] placeholder-[#9c8a80] focus:outline-none';
        const addButton = document.createElement('button');
        addButton.type = 'submit';
        addButton.setAttribute('aria-label', `Aggiungi opzione a ${section.name}`);
        addButton.className = 'meal-option-add-button flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#d6e0e7] text-[10px] text-[#1c1817] active:scale-95';
        addButton.innerHTML = '<i class="fa-solid fa-plus" aria-hidden="true"></i>';
        form.append(input, addButton);
        block.append(form);
        container.append(block);
    });
}

function addMealSection(event) {
    event.preventDefault();
    const input = document.getElementById('meal-plan-section-name');
    const name = input?.value.trim();
    if (!input || !name || !mealPlanState) return;

    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    mealPlanState.sections.push({ id, name, options: [] });
    if (saveMealPlan()) {
        input.value = '';
        renderMealSections();
    } else {
        mealPlanState.sections.pop();
    }
}

function removeMealSection(sectionId) {
    if (!mealPlanState || sectionId === 'breakfast') return;
    const sectionIndex = mealPlanState.sections.findIndex(section => section.id === sectionId);
    if (sectionIndex === -1) return;
    const [section] = mealPlanState.sections.splice(sectionIndex, 1);
    if (saveMealPlan()) {
        renderMealSections();
    } else {
        mealPlanState.sections.splice(sectionIndex, 0, section);
    }
}

function addMealOption(event, sectionId) {
    event.preventDefault();
    const section = mealPlanState?.sections.find(item => item.id === sectionId);
    const input = event.currentTarget.querySelector('input');
    const option = input?.value.trim();
    if (!input || !option || !section) return;

    section.options.push(option);
    if (saveMealPlan()) {
        renderMealSections();
    } else {
        section.options.pop();
    }
}

function removeMealOption(sectionId, index) {
    const section = mealPlanState?.sections.find(item => item.id === sectionId);
    if (!section || !Number.isInteger(index) || index < 0 || index >= section.options.length) return;
    const [option] = section.options.splice(index, 1);
    if (saveMealPlan()) {
        renderMealSections();
    } else {
        section.options.splice(index, 0, option);
    }
}

function updateMealPlanDay(dayIndex, meal, value) {
    if (!mealPlanState) mealPlanState = createEmptyMealPlan();
    if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex >= mealPlanDays.length || (meal !== 'lunch' && meal !== 'dinner')) return;
    mealPlanState.days[dayIndex][meal] = value;
    try {
        localStorage.setItem(mealPlanStorageKey, JSON.stringify(mealPlanState));
        showMealPlanStatus('');
    } catch (error) {
        showMealPlanStatus('Impossibile salvare il piano alimentare. Controlla lo spazio disponibile.');
    }
}

let activeHomeImageSlot = null;
let activeHomeImageZoom = 1;

function openHomeImage(slot) {
    const lightbox = document.getElementById('home-image-lightbox');
    const lightboxImage = document.getElementById('home-image-lightbox-img');
    if (!lightbox || !lightboxImage) return;

    try {
        const image = localStorage.getItem(getHomeImageStorageKey(slot));
        if (!image) return;
        activeHomeImageSlot = slot;
        lightboxImage.src = image;
        setHomeImageZoom(1);
        lightbox.classList.remove('hidden');
        lightbox.classList.add('flex');
        document.body.classList.add('overflow-hidden');
        document.getElementById('home-image-lightbox-close')?.focus();
    } catch (error) {
        showHomeImageStatus(slot, 'Impossibile aprire la foto.');
    }
}

function setHomeImageZoom(zoom) {
    activeHomeImageZoom = Math.min(3, Math.max(1, zoom));
    const lightboxImage = document.getElementById('home-image-lightbox-img');
    const zoomLevel = document.getElementById('home-image-zoom-level');
    if (lightboxImage) lightboxImage.style.transform = `scale(${activeHomeImageZoom})`;
    if (zoomLevel) zoomLevel.innerText = `${Math.round(activeHomeImageZoom * 100)}%`;
}

function changeHomeImageZoom(amount) {
    setHomeImageZoom(activeHomeImageZoom + amount);
}

function closeHomeImage() {
    const lightbox = document.getElementById('home-image-lightbox');
    const lightboxImage = document.getElementById('home-image-lightbox-img');
    lightbox?.classList.add('hidden');
    lightbox?.classList.remove('flex');
    if (lightboxImage) {
        lightboxImage.removeAttribute('src');
        lightboxImage.style.transform = '';
    }
    document.body.classList.remove('overflow-hidden');
    activeHomeImageZoom = 1;
    if (activeHomeImageSlot !== null) {
        document.getElementById(`home-image-view-${activeHomeImageSlot}`)?.focus();
        activeHomeImageSlot = null;
    }
}

function showBackupStatus(message) {
    const status = document.getElementById('backup-status');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('hidden', !message);
}

async function readHomeBackgroundPreferences() {
    let database;
    try {
        database = await openHomeBackgroundDatabase();
        return await new Promise((resolve, reject) => {
            const transaction = database.transaction('preferences', 'readonly');
            const request = transaction.objectStore('preferences').openCursor();
            const entries = [];

            request.onsuccess = () => {
                const cursor = request.result;
                if (!cursor) return;
                entries.push([cursor.key, cursor.value]);
                cursor.continue();
            };
            request.onerror = () => reject(new Error('Impossibile leggere le impostazioni grafiche per il backup.'));
            transaction.oncomplete = () => resolve(entries);
            transaction.onerror = () => reject(new Error('Impossibile leggere le impostazioni grafiche per il backup.'));
            transaction.onabort = () => reject(new Error('Impossibile leggere le impostazioni grafiche per il backup.'));
        });
    } finally {
        database?.close();
    }
}

async function writeHomeBackgroundPreferences(entries) {
    let database;
    try {
        database = await openHomeBackgroundDatabase();
        await new Promise((resolve, reject) => {
            const transaction = database.transaction('preferences', 'readwrite');
            const store = transaction.objectStore('preferences');
            store.clear();
            entries.forEach(([key, value]) => store.put(value, key));
            transaction.oncomplete = resolve;
            transaction.onerror = () => reject(new Error('Impossibile ripristinare le impostazioni grafiche.'));
            transaction.onabort = () => reject(new Error('Impossibile ripristinare le impostazioni grafiche.'));
        });
    } finally {
        database?.close();
    }
}

async function exportAppData() {
    try {
        const backgroundPreferences = await readHomeBackgroundPreferences();
        const localStorageData = Object.keys(localStorage).map(key => [key, localStorage.getItem(key)]);
        const backup = {
            format: 'lifehub-backup',
            version: 2,
            createdAt: new Date().toISOString(),
            localStorage: localStorageData,
            backgroundPreferences
        };
        const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `lifehub-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showBackupStatus(`Backup completo scaricato il ${new Date().toLocaleString('it-IT')}. Conservalo in un posto sicuro.`);
    } catch (error) {
        showBackupStatus(error.message || 'Impossibile creare il backup.');
    }
}

function isValidAppBackup(backup) {
    const hasValidLocalStorage = backup
        && backup.format === 'lifehub-backup'
        && (backup.version === 1 || backup.version === 2)
        && Array.isArray(backup.localStorage)
        && backup.localStorage.every(entry =>
            Array.isArray(entry)
            && entry.length === 2
            && typeof entry[0] === 'string'
            && typeof entry[1] === 'string'
        );
    if (!hasValidLocalStorage) return false;
    if (backup.version === 1) return true;

    return Array.isArray(backup.backgroundPreferences)
        && backup.backgroundPreferences.every(entry =>
            Array.isArray(entry)
            && entry.length === 2
            && typeof entry[0] === 'string'
            && (typeof entry[1] === 'string' || (typeof entry[1] === 'number' && Number.isFinite(entry[1])))
        );
}

async function importAppData(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    let previousStorage = null;
    let previousPreferences = null;
    let restoreStorageOnFailure = false;
    let restorePreferencesOnFailure = false;
    try {
        const backup = JSON.parse(await file.text());
        if (!isValidAppBackup(backup)) {
            throw new Error('Il file selezionato non è un backup LifeHub valido.');
        }
        if (!window.confirm('Il ripristino sostituirà i dati contenuti nel backup. Vuoi continuare?')) return;

        previousStorage = Object.keys(localStorage).map(key => [key, localStorage.getItem(key)]);
        if (backup.version === 2) previousPreferences = await readHomeBackgroundPreferences();
        localStorage.clear();
        restoreStorageOnFailure = true;
        backup.localStorage.forEach(([key, value]) => localStorage.setItem(key, value));
        if (backup.version === 2) {
            await writeHomeBackgroundPreferences(backup.backgroundPreferences);
            restorePreferencesOnFailure = true;
        }

        showBackupStatus('Backup ripristinato. Ricarica l’app per applicare tutti i dati e le impostazioni.');
    } catch (error) {
        if (restoreStorageOnFailure) {
            try {
                localStorage.clear();
                previousStorage.forEach(([key, value]) => localStorage.setItem(key, value));
                if (restorePreferencesOnFailure) await writeHomeBackgroundPreferences(previousPreferences || []);
            } catch (restoreError) {
                showBackupStatus(`Ripristino non riuscito (${error.message || 'errore sconosciuto'}); non è stato possibile recuperare tutti i dati precedenti (${restoreError.message || 'errore sconosciuto'}).`);
                return;
            }
        }
        showBackupStatus(error.message || 'Impossibile ripristinare il backup.');
    } finally {
        input.value = '';
    }
}

function getHomeTasksStorageKey() {
    return `lifehub_home_tasks_${getLocalDateKey()}`;
}

function cleanOldHomeTasks() {
    const prefix = 'lifehub_home_tasks_';
    const today = getLocalDateKey();
    const keysToRemove = [];

    for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (!key || !key.startsWith(prefix)) continue;

        const dateKey = key.slice(prefix.length);
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && dateKey < today) {
            keysToRemove.push(key);
        }
    }

    keysToRemove.forEach(key => localStorage.removeItem(key));
}

function loadHomeTasks() {
    try {
        cleanOldHomeTasks();
    } catch (error) {
        const status = document.getElementById('home-task-status');
        if (status) {
            status.innerText = 'Impossibile eliminare gli obiettivi dei giorni precedenti.';
            status.classList.remove('hidden');
        }
    }

    try {
        const tasks = JSON.parse(localStorage.getItem(getHomeTasksStorageKey()) || '[]');
        return Array.isArray(tasks) ? tasks : [];
    } catch (error) {
        return [];
    }
}

function saveHomeTasks(tasks) {
    const status = document.getElementById('home-task-status');
    try {
        localStorage.setItem(getHomeTasksStorageKey(), JSON.stringify(tasks));
        status?.classList.add('hidden');
        return true;
    } catch (error) {
        if (status) {
            status.innerText = 'Impossibile salvare il promemoria.';
            status.classList.remove('hidden');
        }
        return false;
    }
}

function renderHomeTasks() {
    const listEl = document.getElementById('home-task-list');
    if (!listEl) return;
    const tasks = loadHomeTasks();
    const completedCount = tasks.filter(task => task.completed).length;
    const countEl = document.getElementById('home-task-count');
    const progressEl = document.getElementById('home-task-progress');
    const progressBar = progressEl?.parentElement;
    const percent = tasks.length ? Math.round(completedCount / tasks.length * 100) : 0;

    if (countEl) countEl.innerText = `${completedCount}/${tasks.length}`;
    if (progressEl) progressEl.style.width = `${percent}%`;
    if (progressBar) progressBar.setAttribute('aria-valuenow', String(percent));

    if (tasks.length === 0) {
        listEl.innerHTML = '<p class="py-1 text-xs text-[#9c8a80]">Tutto tranquillo per ora ☕❄️</p>';
        return;
    }

    listEl.innerHTML = tasks.map(task => `
        <div class="cozy-row flex items-center gap-2 px-2.5 py-1.5">
            <input id="home-task-${task.id}" type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleHomeTask('${task.id}', this.checked)" class="h-4 w-4 shrink-0 accent-[#d6e0e7]">
            <label for="home-task-${task.id}" class="min-w-0 flex-1 break-words text-xs ${task.completed ? 'text-[#9c8a80] line-through' : 'text-[#f7f0eb]'}">${escapeRecipeHTML(task.text)}</label>
            <button type="button" onclick="deleteHomeTask('${task.id}')" aria-label="Elimina promemoria ${escapeRecipeHTML(task.text)}" class="shrink-0 px-1 text-[#9c8a80] hover:text-rose-300"><i class="fa-solid fa-xmark"></i></button>
        </div>
    `).join('');
}

function addHomeTask(event) {
    event.preventDefault();
    const input = document.getElementById('home-task-input');
    const text = input?.value.trim();
    if (!text) return;

    const tasks = loadHomeTasks();
    tasks.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text,
        completed: false
    });
    if (!saveHomeTasks(tasks)) return;
    input.value = '';
    renderHomeTasks();
}

function toggleHomeTask(taskId, completed) {
    const tasks = loadHomeTasks();
    const task = tasks.find(item => item.id === taskId);
    if (!task) return;
    task.completed = completed;
    if (saveHomeTasks(tasks)) renderHomeTasks();
}

function deleteHomeTask(taskId) {
    const tasks = loadHomeTasks().filter(task => task.id !== taskId);
    if (saveHomeTasks(tasks)) renderHomeTasks();
}

setInterval(updateDateTime, 1000);

// --- NOTE GIORNALIERE E ALBUM FOTO PERMANENTI ---
let activeDiaryDate = new Date().toISOString().split('T')[0];
let diaryCalendarMonth = new Date();
let diaryNoteSaveTimeout = null;
let diaryNoteDirty = false;

function queueDiaryNoteSave() {
    const textEl = document.getElementById('diary-textarea');
    if (!textEl) return;

    diaryNoteDirty = true;
    const status = document.getElementById('diary-note-status');
    if (status) {
        status.textContent = 'Modifiche non salvate';
        status.classList.remove('hidden');
    }

    clearTimeout(diaryNoteSaveTimeout);
    diaryNoteSaveTimeout = setTimeout(saveDiaryNote, 600);
}

function saveDiaryNote() {
    const textEl = document.getElementById('diary-textarea');
    if (!textEl) return false;

    clearTimeout(diaryNoteSaveTimeout);
    diaryNoteSaveTimeout = null;
    const noteText = textEl.value.trim();
    const status = document.getElementById('diary-note-status');
    try {
        if (noteText.length > 0) {
            localStorage.setItem(`diary_note_text_${activeDiaryDate}`, noteText);
        } else {
            localStorage.removeItem(`diary_note_text_${activeDiaryDate}`);
        }
    } catch (error) {
        if (status) {
            status.textContent = 'Impossibile salvare la nota. Controlla lo spazio disponibile.';
            status.classList.remove('hidden');
        }
        return false;
    }

    diaryNoteDirty = false;
    if (status) {
        status.textContent = 'Nota salvata';
        status.classList.remove('hidden');
    }
    renderDiaryTimeline();
    return true;
}

function goToTodayInDiaryCalendar() {
    const todayStr = new Date().toISOString().split('T')[0];
    const today = new Date();
    diaryCalendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    selectDiaryDate(todayStr);
}

function selectDiaryDate(dateStr, isFuture = false) {
    if (isFuture) return;
    if (diaryNoteDirty && !saveDiaryNote()) return;

    activeDiaryDate = dateStr;
    const textEl = document.getElementById('diary-textarea');
    const titleEl = document.getElementById('diary-selected-date');
    const noteStatus = document.getElementById('diary-note-status');
    if (noteStatus) {
        noteStatus.textContent = '';
        noteStatus.classList.add('hidden');
    }

    const [year, month, day] = dateStr.split('-');
    const selectedDateObj = new Date(year, month - 1, day);
    const todayStr = new Date().toISOString().split('T')[0];

    const formattedDate = selectedDateObj.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });

    if (titleEl) {
        if (dateStr === todayStr) {
            titleEl.innerHTML = `<i class="fa-solid fa-heart mr-2 text-[#e2b4bd]"></i> Nota di Oggi (${formattedDate})`;
        } else {
            titleEl.innerHTML = `<i class="fa-solid fa-calendar-heart mr-2 text-[#e8c2ca]"></i> Nota del ${formattedDate}`;
        }
    }

    const savedNoteText = localStorage.getItem(`diary_note_text_${dateStr}`) || '';
    if (textEl) textEl.value = savedNoteText;

    renderDiaryTimeline();
}

window.addEventListener('pagehide', () => {
    if (diaryNoteDirty) saveDiaryNote();
});

// --- LOGICA ALBUM FOTO PERMANENTI ---
function loadAlbumPhotos(category) {
    const saved = localStorage.getItem(`global_album_${category}`);
    return saved ? JSON.parse(saved) : [];
}

function saveAlbumPhotos(category, photosArray) {
    localStorage.setItem(`global_album_${category}`, JSON.stringify(photosArray));
}

function handlePhotoUpload(event, category) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    let currentPhotos = loadAlbumPhotos(category);

    Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.src = e.target.result;
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                const scaleSize = MAX_WIDTH / img.width;
                canvas.width = MAX_WIDTH;
                canvas.height = img.height * scaleSize;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                const resizedBase64 = canvas.toDataURL('image/jpeg', 0.75);
                currentPhotos.push(resizedBase64);
                saveAlbumPhotos(category, currentPhotos);
                renderPhotoGalleries();
            };
        };
        reader.readAsDataURL(file);
    });
}

function removePhoto(category, index) {
    let currentPhotos = loadAlbumPhotos(category);
    currentPhotos.splice(index, 1);
    saveAlbumPhotos(category, currentPhotos);
    renderPhotoGalleries();
}

function renderPhotoGalleries() {
    renderCustomDiaryAlbums();
}

function loadCustomDiaryAlbums() {
    const saved = localStorage.getItem('lifehub_custom_diary_albums');
    if (!saved) return [];

    const albums = JSON.parse(saved);
    return Array.isArray(albums)
        ? albums.filter(album => album && typeof album.id === 'string' && typeof album.name === 'string')
        : [];
}

function addDiaryAlbum(event) {
    event.preventDefault();
    const input = document.getElementById('diary-album-name');
    const status = document.getElementById('diary-album-status');
    const name = input?.value.trim();
    if (!input || !status || !name) return;

    const albums = loadCustomDiaryAlbums();
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    albums.push({ id, name });
    localStorage.setItem('lifehub_custom_diary_albums', JSON.stringify(albums));
    input.value = '';
    status.textContent = `Album "${name}" aggiunto.`;
    status.classList.remove('hidden');
    renderPhotoGalleries();
}

function removeDiaryAlbum(albumId) {
    const albums = loadCustomDiaryAlbums();
    const album = albums.find(item => item.id === albumId);
    if (!album || !window.confirm(`Eliminare l'album "${album.name}" e tutte le sue foto?`)) return;

    localStorage.removeItem(`global_album_custom_${albumId}`);
    localStorage.setItem('lifehub_custom_diary_albums', JSON.stringify(albums.filter(item => item.id !== albumId)));
    renderPhotoGalleries();
}

function startDiaryAlbumRename(albumId) {
    const form = document.getElementById(`diary-rename-form-${albumId}`);
    const input = document.getElementById(`diary-rename-input-${albumId}`);
    if (!form || !input) return;

    form.classList.remove('hidden');
    input.focus();
    input.select();
}

function cancelDiaryAlbumRename(albumId) {
    document.getElementById(`diary-rename-form-${albumId}`)?.classList.add('hidden');
}

function saveDiaryAlbumName(event, albumId) {
    event.preventDefault();
    const customAlbums = loadCustomDiaryAlbums();
    const customAlbum = albumId.startsWith('custom_')
        ? customAlbums.find(album => `custom_${album.id}` === albumId)
        : null;
    const builtInNames = loadDiaryAlbumNames();
    const currentName = customAlbum?.name || builtInNames[albumId] || (albumId === 'noi' ? 'Noi' : 'Gym');
    const input = document.getElementById(`diary-rename-input-${albumId}`);
    const trimmedName = input?.value.trim();
    const status = document.getElementById('diary-album-status');
    if (!trimmedName || trimmedName.length > 40) {
        input?.setAttribute('aria-invalid', 'true');
        input?.focus();
        if (status) {
            status.textContent = 'Il nome deve contenere da 1 a 40 caratteri.';
            status.classList.remove('hidden');
        }
        return;
    }
    input.removeAttribute('aria-invalid');
    if (trimmedName === currentName) {
        cancelDiaryAlbumRename(albumId);
        return;
    }

    if (customAlbum) {
        customAlbum.name = trimmedName;
        localStorage.setItem('lifehub_custom_diary_albums', JSON.stringify(customAlbums));
    } else if (albumId === 'noi' || albumId === 'gym') {
        builtInNames[albumId] = trimmedName;
        localStorage.setItem('lifehub_diary_album_names', JSON.stringify(builtInNames));
    } else {
        return;
    }

    const savedName = trimmedName;
    renderPhotoGalleries();
    if (status) {
        status.textContent = `Album rinominato in "${savedName}".`;
        status.classList.remove('hidden');
    }
}

function loadDiaryAlbumNames() {
    const saved = localStorage.getItem('lifehub_diary_album_names');
    if (!saved) return {};

    const names = JSON.parse(saved);
    return names && typeof names === 'object' && !Array.isArray(names) ? names : {};
}

function moveDiaryAlbum(albumId, direction) {
    const albums = [
        { id: 'noi' },
        { id: 'gym' },
        ...loadCustomDiaryAlbums().map(album => ({ id: `custom_${album.id}` }))
    ];
    const order = loadDiaryAlbumOrder(albums);
    const index = order.indexOf(albumId);
    const destination = index + direction;
    if (index < 0 || destination < 0 || destination >= order.length) return;

    [order[index], order[destination]] = [order[destination], order[index]];
    localStorage.setItem('lifehub_diary_album_order', JSON.stringify(order));
    renderPhotoGalleries();
}

function loadDiaryAlbumOrder(albums) {
    const albumIds = albums.map(album => album.id);
    const saved = localStorage.getItem('lifehub_diary_album_order');
    let savedOrder = [];
    if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) savedOrder = parsed.filter(id => typeof id === 'string');
    }

    return [...savedOrder.filter(id => albumIds.includes(id)), ...albumIds.filter(id => !savedOrder.includes(id))];
}

function renderCustomDiaryAlbums() {
    const container = document.getElementById('diary-custom-albums');
    if (!container) return;

    container.innerHTML = '';
    const builtInNames = loadDiaryAlbumNames();
    const albums = [
        { id: 'noi', name: builtInNames.noi || 'Noi', category: 'noi', removable: false },
        { id: 'gym', name: builtInNames.gym || 'Gym', category: 'gym', removable: false },
        ...loadCustomDiaryAlbums().map(album => ({
            id: `custom_${album.id}`,
            name: album.name,
            category: `custom_${album.id}`,
            customId: album.id,
            removable: true
        }))
    ];
    const order = loadDiaryAlbumOrder(albums);
    const orderedAlbums = order.map(id => albums.find(album => album.id === id));

    orderedAlbums.forEach((album, index) => {
        const inputId = `diary-photo-input-${album.id}`;
        const galleryId = `diary-gallery-${album.id}`;
        const section = document.createElement('div');
        section.className = 'diary-custom-album pt-4 border-t border-[#e2b4bd]/15 space-y-2';
        const titleClass = album.removable ? 'text-[#3D2B1F]' : 'text-[#f7f0eb]';
        const addButtonClass = album.removable
            ? 'rounded-full border border-[#B7B7B9] bg-[#D6D6D8] px-3 py-1 text-xs font-semibold text-[#3D2B1F]'
            : 'bg-[#382d2a] hover:bg-[#453834] text-[#e8c2ca] text-xs font-semibold px-3 py-1 rounded-full border border-[#e2b4bd]/20 transition-all active:scale-95 flex items-center';
        section.innerHTML = `
            <div class="flex justify-between items-center gap-2">
                <span class="min-w-0 truncate text-[12px] font-cloud font-bold ${titleClass} uppercase tracking-wider">${escapeRecipeHTML(album.name)}</span>
                <div class="flex shrink-0 items-center gap-2">
                    <button type="button" onclick="moveDiaryAlbum('${album.id}', -1)" aria-label="Sposta ${escapeRecipeHTML(album.name)} in alto" title="Sposta in alto" ${index === 0 ? 'disabled' : ''} class="rounded-full border border-[#B7B7B9] bg-[#D6D6D8] px-2 py-1 text-xs text-[#3D2B1F] disabled:opacity-40 disabled:cursor-not-allowed">
                        <i class="fa-solid fa-arrow-up" aria-hidden="true"></i>
                    </button>
                    <button type="button" onclick="moveDiaryAlbum('${album.id}', 1)" aria-label="Sposta ${escapeRecipeHTML(album.name)} in basso" title="Sposta in basso" ${index === orderedAlbums.length - 1 ? 'disabled' : ''} class="rounded-full border border-[#B7B7B9] bg-[#D6D6D8] px-2 py-1 text-xs text-[#3D2B1F] disabled:opacity-40 disabled:cursor-not-allowed">
                        <i class="fa-solid fa-arrow-down" aria-hidden="true"></i>
                    </button>
                    <button type="button" onclick="startDiaryAlbumRename('${album.id}')" aria-label="Rinomina album ${escapeRecipeHTML(album.name)}" title="Rinomina album" class="rounded-full border border-[#B7B7B9] bg-[#D6D6D8] px-2 py-1 text-xs text-[#3D2B1F]">
                        <i class="fa-solid fa-pen" aria-hidden="true"></i>
                    </button>
                    <input type="file" id="${inputId}" accept="image/*" multiple onchange="handlePhotoUpload(event, '${album.category}')" class="hidden">
                    <button type="button" onclick="document.getElementById('${inputId}').click()" class="${addButtonClass}">
                        <i class="fa-solid fa-plus mr-1.5 text-[10px]"></i> Aggiungi Foto
                    </button>
                    ${album.removable ? `<button type="button" onclick="removeDiaryAlbum('${album.customId}')" aria-label="Elimina album ${escapeRecipeHTML(album.name)}" title="Elimina album" class="rounded-full border border-[#B7B7B9] bg-[#D6D6D8] px-2 py-1 text-xs text-[#3D2B1F]">
                        <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
                    </button>` : ''}
                </div>
            </div>
            <form id="diary-rename-form-${album.id}" onsubmit="saveDiaryAlbumName(event, '${album.id}')" class="hidden flex items-center gap-2">
                <input id="diary-rename-input-${album.id}" type="text" maxlength="40" required value="${escapeRecipeHTML(album.name)}" aria-label="Nuovo nome per ${escapeRecipeHTML(album.name)}" class="cozy-input min-w-0 flex-1 rounded-xl px-3 py-2 text-xs text-[#3D2B1F] focus:outline-none">
                <button type="submit" class="rounded-full border border-[#B7B7B9] bg-[#D6D6D8] px-3 py-1.5 text-xs font-semibold text-[#3D2B1F]">Salva</button>
                <button type="button" onclick="cancelDiaryAlbumRename('${album.id}')" class="rounded-full border border-[#B7B7B9] px-3 py-1.5 text-xs font-semibold text-[#3D2B1F]">Annulla</button>
            </form>
            <div id="${galleryId}" class="flex items-center space-x-3 overflow-x-auto no-scrollbar py-1 px-0.5 scroll-smooth"></div>
        `;
        container.appendChild(section);
        renderSingleGallery(galleryId, loadAlbumPhotos(album.category), album.category);
    });
}

// --- CALENDARIO ALLENAMENTI ---
let gymCalendarDate = new Date();

function getGymMonthKey(year, month) {
    return `gym_calendar_${year}-${String(month + 1).padStart(2, '0')}`;
}

function loadGymCheckedDays(year, month) {
    const saved = localStorage.getItem(getGymMonthKey(year, month));
    return saved ? JSON.parse(saved) : [];
}

function saveGymCheckedDays(year, month, checkedDays) {
    localStorage.setItem(getGymMonthKey(year, month), JSON.stringify(checkedDays));
}

function renderGymCalendar() {
    const calendarGrid = document.getElementById('gym-calendar-grid');
    const monthTitle = document.getElementById('gym-month-title');
    const completedCount = document.getElementById('gym-completed-count');
    if (!calendarGrid || !monthTitle || !completedCount) return;

    const year = gymCalendarDate.getFullYear();
    const month = gymCalendarDate.getMonth();
    const monthName = gymCalendarDate.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const mondayOffset = firstDay === 0 ? 6 : firstDay - 1;
    const checkedDays = loadGymCheckedDays(year, month);
    const today = new Date();

    monthTitle.innerText = monthName;
    calendarGrid.innerHTML = '';

    for (let blankIndex = 0; blankIndex < mondayOffset; blankIndex++) {
        calendarGrid.innerHTML += '<div class="min-h-[58px]"></div>';
    }

    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
        const isChecked = checkedDays.includes(dayNumber);
        const isToday = dayNumber === today.getDate() && month === today.getMonth() && year === today.getFullYear();
        const todayClass = isToday ? 'ring-2 ring-[#e0a98b]/70' : '';
        const checkedClass = isChecked ? 'bg-[#d6e0e7]/25 border-[#d6e0e7]/60' : 'bg-[#2b2321]/55 border-[#e2b4bd]/10';

        calendarGrid.innerHTML += `
            <label class="gym-day-cell min-h-[58px] rounded-2xl border ${checkedClass} ${todayClass} flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95">
                <span class="text-[10px] ${isChecked ? 'text-[#d6e0e7]' : 'text-[#c7b3a6]'}">${dayNumber}</span>
                <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleGymDay(${dayNumber}, this.checked)" class="w-4 h-4 accent-[#d6e0e7] cursor-pointer">
            </label>
        `;
    }

    completedCount.innerText = checkedDays.length;
}

function toggleGymDay(dayNumber, isChecked) {
    const year = gymCalendarDate.getFullYear();
    const month = gymCalendarDate.getMonth();
    const checkedDays = loadGymCheckedDays(year, month).filter(day => day !== dayNumber);
    if (isChecked) checkedDays.push(dayNumber);
    checkedDays.sort((firstDay, secondDay) => firstDay - secondDay);
    saveGymCheckedDays(year, month, checkedDays);
    renderGymCalendar();
}

function changeGymMonth(offset) {
    gymCalendarDate = new Date(gymCalendarDate.getFullYear(), gymCalendarDate.getMonth() + offset, 1);
    renderGymCalendar();
}

function goToCurrentGymMonth() {
    gymCalendarDate = new Date();
    renderGymCalendar();
}

function renderSingleGallery(containerId, photosArray, category) {
    const galleryEl = document.getElementById(containerId);
    if (!galleryEl) return;

    galleryEl.innerHTML = '';
    if (photosArray.length === 0) {
        galleryEl.innerHTML = `<span class="text-[11px] text-[#9c8a80] italic py-1">Nessuna foto salvata in questo album. ❄️</span>`;
        return;
    }

    photosArray.forEach((photoSrc, idx) => {
        galleryEl.innerHTML += `
            <div class="cozy-photo-card relative group shrink-0 w-64 h-64 rounded-3xl overflow-hidden border border-[#e2b4bd]/20 bg-[#1c1817] shadow-xl">
                <img src="${photoSrc}" class="w-full h-full object-cover">
                <button onclick="removePhoto('${category}', ${idx})" class="absolute top-2.5 right-2.5 bg-[#1c1817]/60 hover:bg-rose-900/80 backdrop-blur-md text-[#f7f0eb]/80 hover:text-white w-6 h-6 rounded-full text-[10px] flex items-center justify-center transition-all duration-200 border border-white/10">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        `;
    });
}

function renderDiaryTimeline() {
    const timelineEl = document.getElementById('diary-timeline');
    if (!timelineEl) return;
    
    timelineEl.innerHTML = '';
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    for (let i = -30; i <= 5; i++) {
        const d = new Date();
        d.setDate(today.getDate() + i);
        const dateStr = d.toISOString().split('T')[0];
        
        const dayNum = d.getDate();
        const monthName = d.toLocaleDateString('it-IT', { month: 'short' }).replace('.', '');
        
        const hasNote = localStorage.getItem(`diary_note_text_${dateStr}`) !== null;
        const isActive = activeDiaryDate === dateStr;
        const isFuture = dateStr > todayStr;
        const isToday = dateStr === todayStr;

        let btnClass = "";

        if (isFuture) {
            btnClass = "bg-[#1c1817]/30 border-[#e2b4bd]/5 text-[#9c8a80]/30 opacity-40 cursor-not-allowed";
        } else if (isActive) {
            btnClass = "bg-[#e8c2ca] border-[#e8c2ca] text-[#1c1817] shadow-lg scale-105 z-10 font-bold";
        } else if (isToday) {
            btnClass = "bg-[#382d2a] border-[#e8c2ca]/60 text-[#e8c2ca]";
        } else if (hasNote) {
            btnClass = "bg-[#2b2321] border-[#e2b4bd]/35 text-[#e8c2ca]";
        } else {
            btnClass = "bg-[#1c1817]/60 border-[#e2b4bd]/10 text-[#9c8a80]";
        }

        const todayBadge = isToday ? '<span class="text-[8px] uppercase tracking-tighter text-[#e8c2ca] font-extrabold -mt-0.5">Oggi</span>' : '';

        timelineEl.innerHTML += `
            <button id="diary-day-${dateStr}" onclick="selectDiaryDate('${dateStr}', ${isFuture})" class="diary-day-button flex flex-col items-center justify-center min-w-[54px] h-16 rounded-2xl border transition-all duration-200 shrink-0 ${btnClass}">
                ${todayBadge}
                <span class="text-[9px] font-semibold uppercase">${monthName}</span>
                <span class="text-sm font-bold font-cloud">${dayNum}</span>
                ${hasNote && !isActive && !isFuture ? '<span class="w-1.5 h-1.5 bg-[#e8c2ca] rounded-full mt-0.5"></span>' : ''}
            </button>
        `;
    }

    renderDiaryCalendar();
    if (!timelineEl.classList.contains('hidden')) {
        setTimeout(centerDiarySelectedDate, 50);
    }
}

function toggleDiaryCalendar() {
    const calendarEl = document.getElementById('diary-calendar');
    const timelineEl = document.getElementById('diary-timeline');
    const toggleButton = document.getElementById('diary-calendar-toggle');
    if (!calendarEl || !timelineEl || !toggleButton) return;

    const showCalendar = calendarEl.classList.contains('hidden');
    if (showCalendar) {
        const [year, month] = activeDiaryDate.split('-').map(Number);
        diaryCalendarMonth = new Date(year, month - 1, 1);
        renderDiaryCalendar();
        calendarEl.classList.remove('hidden');
        timelineEl.classList.add('hidden');
        toggleButton.innerHTML = '<i class="fa-solid fa-list mr-1" aria-hidden="true"></i> Giorni recenti';
        toggleButton.setAttribute('aria-label', 'Mostra i giorni recenti');
        toggleButton.setAttribute('aria-expanded', 'true');
    } else {
        calendarEl.classList.add('hidden');
        timelineEl.classList.remove('hidden');
        toggleButton.innerHTML = '<i class="fa-solid fa-calendar-days mr-1" aria-hidden="true"></i> Calendario';
        toggleButton.setAttribute('aria-label', 'Apri il calendario');
        toggleButton.setAttribute('aria-expanded', 'false');
        setTimeout(centerDiarySelectedDate, 50);
    }
}

function changeDiaryCalendarMonth(offset) {
    const nextMonth = new Date(diaryCalendarMonth.getFullYear(), diaryCalendarMonth.getMonth() + offset, 1);
    const today = new Date();
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    if (nextMonth > currentMonth) return;

    diaryCalendarMonth = nextMonth;
    renderDiaryCalendar();
}

function renderDiaryCalendar() {
    const monthEl = document.getElementById('diary-calendar-month');
    const gridEl = document.getElementById('diary-calendar-grid');
    const nextButton = document.getElementById('diary-calendar-next');
    if (!monthEl || !gridEl) return;

    const year = diaryCalendarMonth.getFullYear();
    const month = diaryCalendarMonth.getMonth();
    const todayStr = new Date().toISOString().split('T')[0];
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekdays = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

    monthEl.textContent = diaryCalendarMonth.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
    if (nextButton) {
        const currentMonth = new Date();
        nextButton.disabled = new Date(year, month + 1, 1) > new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    }

    let calendarMarkup = weekdays.map(day => `
        <span role="columnheader" class="py-1 text-[10px] font-semibold uppercase text-[#c4b5ad]">${day}</span>
    `).join('');
    calendarMarkup += '<span aria-hidden="true"></span>'.repeat(firstWeekday);

    for (let day = 1; day <= daysInMonth; day += 1) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const date = new Date(year, month, day);
        const isFuture = dateStr > todayStr;
        const isToday = dateStr === todayStr;
        const isActive = dateStr === activeDiaryDate;
        const hasNote = localStorage.getItem(`diary_note_text_${dateStr}`) !== null;
        const dayLabel = date.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        const stateClasses = [
            isActive ? 'is-active' : '',
            isToday ? 'is-today' : '',
            isFuture ? 'is-future' : ''
        ].filter(Boolean).join(' ');

        calendarMarkup += `
            <button type="button" role="gridcell" ${isFuture ? 'disabled' : `onclick="selectDiaryDate('${dateStr}')"`} aria-label="${dayLabel}${hasNote ? ', nota presente' : ''}" class="diary-calendar-day ${stateClasses} relative flex min-h-10 items-center justify-center rounded-xl border text-xs font-semibold transition-colors">
                ${day}
                ${hasNote ? '<span aria-hidden="true" class="diary-calendar-note absolute bottom-1 h-1 w-1 rounded-full"></span>' : ''}
            </button>
        `;
    }

    gridEl.innerHTML = calendarMarkup;
}

function centerDiarySelectedDate() {
    const activeEl = document.getElementById(`diary-day-${activeDiaryDate}`);
    const timelineEl = document.getElementById('diary-timeline');
    if (activeEl && timelineEl) {
        const scrollLeft = activeEl.offsetLeft - (timelineEl.clientWidth / 2) + (activeEl.clientWidth / 2);
        timelineEl.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    }
}

// --- LOGICA LISTA SPESA CON TIMER DI SCOMPARSA (3 SECONDI) ---
function loadShoppingList() {
    const saved = localStorage.getItem('lifehub_shopping_list');
    return saved ? JSON.parse(saved) : [];
}

const defaultShoppingSections = [
    { id: 'colazione', name: 'Colazione', foods: [] },
    { id: 'pranzo', name: 'Pranzo', foods: [] },
    { id: 'cena', name: 'Cena', foods: [] }
];

function showShoppingFoodStatus(message) {
    const status = document.getElementById('shopping-food-status');
    if (!status) return;
    status.innerText = message;
    status.classList.toggle('hidden', !message);
}

function normalizeShoppingFood(food) {
    const text = typeof food === 'string' ? food.trim() : food?.text?.trim();
    if (!text) return null;
    return {
        text,
        note: typeof food === 'string' ? '' : food?.note?.trim() || '',
        checked: typeof food === 'string' ? false : Boolean(food?.checked)
    };
}

function loadShoppingSections() {
    try {
        const savedSections = localStorage.getItem('lifehub_shopping_sections');
        if (savedSections !== null) {
            const sections = JSON.parse(savedSections);
            if (!Array.isArray(sections)) throw new Error('Formato delle sezioni salvate non valido.');
            return sections
                .filter(section => section && typeof section.name === 'string')
                .map(section => ({
                    id: String(section.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || `sezione-${Math.random().toString(36).slice(2, 9)}`,
                    name: section.name.trim(),
                    foods: Array.isArray(section.foods)
                        ? section.foods.map(normalizeShoppingFood).filter(Boolean)
                        : []
                }))
                .filter(section => section.name);
        }

        const sections = defaultShoppingSections.map(section => ({ ...section, foods: [] }));
        const legacySavedFoods = localStorage.getItem('lifehub_shopping_foods');
        const oldFoods = legacySavedFoods === null
            ? loadShoppingList().map(item => ({ text: item.text, note: item.note || '' }))
            : JSON.parse(legacySavedFoods);
        const migratedFoods = Array.isArray(oldFoods) ? oldFoods.map(normalizeShoppingFood).filter(Boolean) : [];
        if (migratedFoods.length) sections.push({ id: 'altro', name: 'Altri alimenti', foods: migratedFoods });
        saveShoppingSections(sections);
        return sections;
    } catch (error) {
        showShoppingFoodStatus(error.message || 'Impossibile caricare le sezioni degli alimenti.');
        return defaultShoppingSections.map(section => ({ ...section, foods: [] }));
    }
}

function saveShoppingSections(sections) {
    try {
        localStorage.setItem('lifehub_shopping_sections', JSON.stringify(sections));
        showShoppingFoodStatus('');
        return true;
    } catch (error) {
        showShoppingFoodStatus('Impossibile salvare le sezioni. Lo spazio di archiviazione potrebbe essere esaurito.');
        return false;
    }
}

function rememberShoppingFood(sectionId, text, note) {
    const sections = loadShoppingSections();
    const section = sections.find(item => item.id === sectionId);
    if (!section) return false;
    const existingFood = section.foods.find(food => food.text.toLocaleLowerCase() === text.toLocaleLowerCase());
    if (existingFood) {
        if (note) existingFood.note = note;
        existingFood.checked = false;
    } else {
        section.foods.push({ text, note, checked: false });
    }

    clearSavedShoppingFoodTimeout(sectionId, text);
    section.foods.sort((first, second) => first.text.localeCompare(second.text, 'it', { sensitivity: 'base' }));
    return saveShoppingSections(sections);
}

function deleteShoppingFood(sectionId, foodText) {
    const sections = loadShoppingSections();
    const section = sections.find(item => item.id === sectionId);
    if (!section) return;
    clearSavedShoppingFoodTimeout(sectionId, foodText);
    section.foods = section.foods.filter(food => food.text.toLocaleLowerCase() !== foodText.toLocaleLowerCase());
    if (!saveShoppingSections(sections)) return;
    renderShoppingFoods();
}

function addShoppingSection(event) {
    event.preventDefault();
    const input = document.getElementById('shopping-section-name-input');
    const name = input?.value.trim();
    if (!name) return;

    const sections = loadShoppingSections();
    if (sections.some(section => section.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
        showShoppingFoodStatus('Esiste già una sezione con questo nome.');
        return;
    }

    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    sections.push({ id, name, foods: [] });
    if (!saveShoppingSections(sections)) return;
    input.value = '';
    renderShoppingFoods();
}

function deleteShoppingSection(sectionId) {
    const sections = loadShoppingSections();
    const section = sections.find(item => item.id === sectionId);
    if (!section || !window.confirm(`Eliminare la sezione "${section.name}" e i suoi alimenti salvati?`)) return;
    section.foods.forEach(food => clearSavedShoppingFoodTimeout(sectionId, food.text));
    if (!saveShoppingSections(sections.filter(item => item.id !== sectionId))) return;
    renderShoppingFoods();
}

function saveShoppingList(list) {
    localStorage.setItem('lifehub_shopping_list', JSON.stringify(list));
}

let shoppingTimeouts = {};

function addShoppingItem() {
    const itemInput = document.getElementById('shopping-item-input');
    const noteInput = document.getElementById('shopping-note-input');
    if (!itemInput) return;

    const text = itemInput.value.trim();
    const note = noteInput?.value.trim() || '';
    const sectionSelect = document.getElementById('shopping-section-select');
    const destination = sectionSelect?.value || '__general__';

    if (text === '') return;

    if (destination === '__general__') {
        const list = loadShoppingList();
        list.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            text,
            note,
            checked: false
        });
        saveShoppingList(list);
    } else if (!rememberShoppingFood(destination, text, note)) {
        showShoppingFoodStatus('La sezione selezionata non esiste più.');
        renderShoppingFoods();
        return;
    }

    itemInput.value = '';
    if (noteInput) noteInput.value = '';

    if (destination === '__general__') {
        renderShoppingList();
    } else {
        renderShoppingFoods();
    }
}

const shoppingSectionOpenState = {};
const savedShoppingFoodTimeouts = {};

function setShoppingSectionOpen(sectionId, isOpen) {
    shoppingSectionOpenState[sectionId] = isOpen;
}

function getSavedShoppingFoodTimeoutKey(sectionId, foodText) {
    return `${sectionId}:${foodText.toLocaleLowerCase()}`;
}

function clearSavedShoppingFoodTimeout(sectionId, foodText) {
    const timeoutKey = getSavedShoppingFoodTimeoutKey(sectionId, foodText);
    if (savedShoppingFoodTimeouts[timeoutKey]) {
        clearTimeout(savedShoppingFoodTimeouts[timeoutKey]);
        delete savedShoppingFoodTimeouts[timeoutKey];
    }
}

function scheduleSavedShoppingFoodRemoval(sectionId, foodText) {
    const timeoutKey = getSavedShoppingFoodTimeoutKey(sectionId, foodText);
    if (savedShoppingFoodTimeouts[timeoutKey]) return;

    savedShoppingFoodTimeouts[timeoutKey] = setTimeout(() => {
        delete savedShoppingFoodTimeouts[timeoutKey];
        const sections = loadShoppingSections();
        const section = sections.find(item => item.id === sectionId);
        const food = section?.foods.find(item => item.text.toLocaleLowerCase() === foodText.toLocaleLowerCase());
        if (!section || !food?.checked) return;

        section.foods = section.foods.filter(item => item.text.toLocaleLowerCase() !== foodText.toLocaleLowerCase());
        if (saveShoppingSections(sections)) renderShoppingFoods();
    }, 3000);
}

function handleSavedShoppingFoodCheck(checkbox, sectionId, foodText) {
    const sections = loadShoppingSections();
    const section = sections.find(item => item.id === sectionId);
    const food = section?.foods.find(item => item.text.toLocaleLowerCase() === foodText.toLocaleLowerCase());
    if (!section || !food) return;

    const previousState = food.checked;
    food.checked = checkbox.checked;
    if (!saveShoppingSections(sections)) {
        food.checked = previousState;
        checkbox.checked = previousState;
        return;
    }

    const foodCard = checkbox.closest('[data-saved-food-card]');
    foodCard?.classList.toggle('opacity-50', food.checked);
    foodCard?.classList.toggle('line-through', food.checked);

    if (food.checked) {
        scheduleSavedShoppingFoodRemoval(sectionId, foodText);
    } else {
        clearSavedShoppingFoodTimeout(sectionId, foodText);
    }
}

function updateShoppingAddMode() {
    const sectionSelect = document.getElementById('shopping-section-select');
    const addButton = document.getElementById('shopping-add-button');
    const hint = document.getElementById('shopping-add-hint');
    if (!sectionSelect || !addButton || !hint) return;

    const isGeneralList = sectionSelect.value === '__general__';
    addButton.querySelector('span').innerText = isGeneralList ? 'Aggiungi alla lista' : 'Salva nella sezione';
    hint.innerText = isGeneralList
        ? 'Aggiunge il prodotto alla lista generale della spesa.'
        : 'Salva il prodotto solo nella sezione selezionata.';
}

function renderShoppingFoods() {
    const container = document.getElementById('shopping-food-list');
    if (!container) return;

    const sections = loadShoppingSections();
    const sectionSelect = document.getElementById('shopping-section-select');
    if (sectionSelect) {
        const selectedId = sectionSelect.value;
        sectionSelect.innerHTML = '<option value="__general__">Lista generale</option>' + sections.map(section =>
            `<option value="${escapeRecipeHTML(section.id)}">${escapeRecipeHTML(section.name)}</option>`
        ).join('');
        if (selectedId === '__general__' || sections.some(section => section.id === selectedId)) {
            sectionSelect.value = selectedId;
        } else {
            sectionSelect.value = '__general__';
        }
        updateShoppingAddMode();
    }

    sections.forEach(section => {
        section.foods.filter(food => food.checked)
            .forEach(food => scheduleSavedShoppingFoodRemoval(section.id, food.text));
    });

    container.innerHTML = sections.map(section => `
        <section class="cozy-inset-panel overflow-hidden">
            <div class="flex items-center gap-2 px-3 py-2.5">
                <details class="group min-w-0 flex-1" ${shoppingSectionOpenState[section.id] !== false ? 'open' : ''} ontoggle="setShoppingSectionOpen('${escapeRecipeHTML(section.id)}', this.open)">
                    <summary class="flex cursor-pointer list-none items-center justify-between gap-2">
                        <h4 class="font-cloud text-sm font-bold text-[#f3d5b5]">${escapeRecipeHTML(section.name)}</h4>
                        <i class="fa-solid fa-chevron-down shrink-0 text-[10px] text-[#c7b3a6] transition-transform group-open:rotate-180"></i>
                    </summary>
                    <div class="space-y-2.5 pt-3">
                        ${section.foods.length ? `<div class="flex flex-wrap gap-2">${section.foods.map(food => `
                            <div data-saved-food-card class="inline-flex min-h-10 items-stretch overflow-hidden rounded-xl border border-[#e2b4bd]/20 bg-[#1c1817]/45 ${food.checked ? 'opacity-50 line-through' : ''}">
                                <label class="flex cursor-pointer items-center gap-2 border-r border-[#e2b4bd]/15 px-2.5" title="Segna ${escapeRecipeHTML(food.text)} come completato">
                                    <input type="checkbox" ${food.checked ? 'checked' : ''} onchange="handleSavedShoppingFoodCheck(this, this.dataset.section, this.dataset.food)" data-section="${escapeRecipeHTML(section.id)}" data-food="${escapeRecipeHTML(food.text)}" aria-label="Segna ${escapeRecipeHTML(food.text)} come completato" class="h-4 w-4 shrink-0 cursor-pointer accent-[#e8c2ca]">
                                </label>
                                <span class="inline-flex items-center px-3 py-2 text-left text-xs font-semibold text-[#f7f0eb]">
                                    <span class="flex flex-col items-start"><span>${escapeRecipeHTML(food.text)}</span>${food.note ? `<span class="text-[10px] font-normal text-[#c9b49b]">${escapeRecipeHTML(food.note)}</span>` : ''}</span>
                                </span>
                                <button type="button" onclick="deleteShoppingFood(this.dataset.section, this.dataset.food)" data-section="${escapeRecipeHTML(section.id)}" data-food="${escapeRecipeHTML(food.text)}" aria-label="Elimina ${escapeRecipeHTML(food.text)} dagli alimenti salvati" title="Elimina alimento salvato" class="px-2 text-[#9c8a80] transition-colors hover:bg-rose-400/10 hover:text-rose-300">
                                    <i class="fa-solid fa-xmark"></i>
                                </button>
                            </div>
                        `).join('')}</div>` : '<p class="text-[11px] italic text-[#9c8a80]">Nessun alimento salvato in questa sezione.</p>'}
                    </div>
                </details>
                ${section.id.startsWith('custom-') ? `<button type="button" onclick="deleteShoppingSection('${escapeRecipeHTML(section.id)}')" aria-label="Elimina la sezione ${escapeRecipeHTML(section.name)}" class="shrink-0 rounded-lg px-2 py-1 text-[10px] text-[#9c8a80] hover:bg-rose-400/10 hover:text-rose-300"><i class="fa-solid fa-trash-can mr-1"></i>Elimina sezione</button>` : ''}
            </div>
        </section>
    `).join('');
}

function handleShoppingCheck(checkbox, id) {
    const list = loadShoppingList();
    const item = list.find(i => i.id === id);
    if (!item) return;

    item.checked = checkbox.checked;
    saveShoppingList(list);

    const rowEl = document.getElementById(`shopping-row-${id}`);

    if (checkbox.checked) {
        if (rowEl) rowEl.classList.add('opacity-50', 'line-through', 'transition-all', 'duration-300');
        
        // Avvia timer di 3 secondi per la rimozione automatica
        shoppingTimeouts[id] = setTimeout(() => {
            const currentList = loadShoppingList();
            const filteredList = currentList.filter(i => i.id !== id);
            saveShoppingList(filteredList);
            renderShoppingList();
        }, 3000);
    } else {
        if (rowEl) rowEl.classList.remove('opacity-50', 'line-through');
        // Se viene deselezionato prima dei 3 secondi, blocca la rimozione
        if (shoppingTimeouts[id]) {
            clearTimeout(shoppingTimeouts[id]);
            delete shoppingTimeouts[id];
        }
    }
}

function deleteShoppingItem(id) {
    if (shoppingTimeouts[id]) {
        clearTimeout(shoppingTimeouts[id]);
        delete shoppingTimeouts[id];
    }
    const list = loadShoppingList();
    const filtered = list.filter(i => i.id !== id);
    saveShoppingList(filtered);
    renderShoppingList();
}

function renderShoppingList() {
    const container = document.getElementById('shopping-list-container');
    if (!container) return;

    renderShoppingFoods();
    const list = loadShoppingList();
    container.innerHTML = '';

    if (list.length === 0) {
        container.innerHTML = `<span class="text-[11px] text-[#9c8a80] italic py-3 block text-center">La lista della spesa è vuota. ☕❄️</span>`;
        return;
    }

    list.forEach(item => {
        container.innerHTML += `
            <div id="shopping-row-${item.id}" class="cozy-row flex items-center justify-between p-3 transition-all duration-300 ${item.checked ? 'opacity-50 line-through' : ''}">
                <div class="flex items-center space-x-3 flex-grow pr-2">
                    <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="handleShoppingCheck(this, '${item.id}')" class="w-4 h-4 accent-[#e8c2ca] rounded cursor-pointer">
                    <div class="flex flex-col">
                        <span class="font-semibold text-[#f7f0eb] text-xs">${escapeRecipeHTML(item.text)}</span>
                        ${item.note ? `<span class="text-[10px] text-[#9c8a80] italic">${escapeRecipeHTML(item.note)}</span>` : ''}
                    </div>
                </div>
                <button onclick="deleteShoppingItem('${item.id}')" class="text-[#9c8a80] hover:text-rose-400 text-xs px-2 py-1 transition-colors">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        `;
    });
}

// PERSISTENZA DATI ESAMI (localStorage)
function saveExamData(examId) {
    const statusEl = document.getElementById(`status-${examId}`);
    const gradeEl = document.getElementById(`grade-${examId}`);
    if (statusEl && gradeEl) {
        localStorage.setItem(`exam_${examId}`, JSON.stringify({
            status: statusEl.value,
            grade: gradeEl.value
        }));
    }
}

function loadExamData(examId) {
    const saved = localStorage.getItem(`exam_${examId}`);
    return saved ? JSON.parse(saved) : { status: 'da_fare', grade: '' };
}

const universityScheduleDays = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const universityScheduleHours = Array.from({ length: 13 }, (_, index) => {
    return String(index + 8);
});

function getUniversityScheduleSubjects() {
    const all = Object.values(examList).flat();
    return {
        all,
        available: all.filter(exam => loadExamData(exam.id).status !== 'superato')
    };
}

function renderUniversityScheduleOptions(value, subjects) {
    const knownSubject = subjects.all.find(exam => exam.name === value);
    const completedSubject = knownSubject && !subjects.available.includes(knownSubject);
    const retainedOption = completedSubject
        ? `<option value="${escapeRecipeHTML(value)}" selected disabled>${escapeRecipeHTML(value)} (Fatto)</option>`
        : value && !knownSubject
            ? `<option value="${escapeRecipeHTML(value)}" selected>${escapeRecipeHTML(value)}</option>`
            : '';
    const subjectOptions = subjects.available.map(exam => `<option value="${escapeRecipeHTML(exam.name)}" ${value === exam.name ? 'selected' : ''}>${escapeRecipeHTML(exam.name)}</option>`).join('');

    return `<option value="" ${value ? '' : 'selected'}>-</option>${retainedOption}${subjectOptions}`;
}

function refreshUniversityScheduleOptions() {
    const body = document.getElementById('uni-schedule-body');
    if (!body) return;

    const subjects = getUniversityScheduleSubjects();
    body.querySelectorAll('select[data-schedule-day]').forEach(select => {
        const value = select.value;
        select.innerHTML = renderUniversityScheduleOptions(value, subjects);
    });
}

function initUniversitySchedule() {
    const head = document.getElementById('uni-schedule-head');
    const body = document.getElementById('uni-schedule-body');
    if (!head || !body) return;

    let schedule = {};
    try {
        schedule = JSON.parse(localStorage.getItem('lifehub_university_schedule') || '{}');
    } catch (error) {
        schedule = {};
    }
    if (!schedule || typeof schedule !== 'object' || Array.isArray(schedule)) schedule = {};

    const subjects = getUniversityScheduleSubjects();

    head.innerHTML = `<tr>
        <th scope="col" class="sticky left-0 z-10 rounded-lg bg-[#d9d2c8] px-3 py-2 text-left font-bold text-[#51463c]">Giorno</th>
        ${universityScheduleHours.map(hour => `<th scope="col" class="rounded-lg bg-[#d9d2c8] px-2 py-2 font-semibold text-[#51463c]">${hour}</th>`).join('')}
    </tr>`;
    body.innerHTML = universityScheduleDays.map((day, dayIndex) => `
        <tr>
            <th scope="row" class="sticky left-0 z-10 rounded-lg border border-[#c9bfb2] bg-[#ded8cf] px-3 py-2 text-left font-semibold text-[#51463c]">${day}</th>
            ${universityScheduleHours.map((hour, hourIndex) => {
                const value = typeof schedule[dayIndex]?.[hourIndex] === 'string' ? schedule[dayIndex][hourIndex] : '';
                return `<td class="rounded-lg border border-[#d4ccc1] bg-[#f2efe9] p-1">
                    <select data-schedule-day="${dayIndex}" data-schedule-hour="${hourIndex}" aria-label="${day}, ore ${hour}" class="w-full min-w-[60px] rounded-md bg-transparent px-1 py-2 text-center text-[10px] text-[#40372f] focus:bg-white/60 focus:outline-none">
                        ${renderUniversityScheduleOptions(value, subjects)}
                    </select>
                </td>`;
            }).join('')}
        </tr>
    `).join('');

    const saveScheduleInput = event => {
        const input = event.target.closest('[data-schedule-day]');
        if (!input) return;

        const dayIndex = input.dataset.scheduleDay;
        const hourIndex = input.dataset.scheduleHour;
        if (!schedule[dayIndex]) schedule[dayIndex] = {};
        schedule[dayIndex][hourIndex] = input.value;

        const status = document.getElementById('uni-schedule-status');
        try {
            localStorage.setItem('lifehub_university_schedule', JSON.stringify(schedule));
            if (status) status.innerText = 'Salvato';
        } catch (error) {
            if (status) status.innerText = 'Salvataggio non riuscito';
        }
    };

    body.addEventListener('change', saveScheduleInput);
}

function updateExamStatus(selectEl, examId) {
    const row = document.getElementById(`exam-row-${examId}`);
    const statusClasses = ['exam-status-todo', 'exam-status-done', 'exam-status-in-progress', 'exam-status-failed'];
    const legacyColorClasses = [
        'bg-[#1c1817]/50', 'border-[#e2b4bd]/10',
        'bg-[#d6e0e7]/20', 'border-[#d6e0e7]/40',
        'bg-[#f3d5b5]/20', 'border-[#f3d5b5]/40',
        'bg-[#e2b4bd]/20', 'border-[#e2b4bd]/40',
        'bg-[#d6e0e7]/45', 'border-[#d6e0e7]/70',
        'bg-[#f2e3a0]/45', 'border-[#d7c46c]/70',
        'bg-[#e8b4b4]/45', 'border-[#d28c8c]/70'
    ];
    row.classList.remove(...statusClasses, ...legacyColorClasses);
    const statusClass = {
        superato: 'exam-status-done',
        preparando: 'exam-status-in-progress',
        bocciato: 'exam-status-failed'
    }[selectEl.value] || 'exam-status-todo';
    row.classList.add(statusClass);

    saveExamData(examId);
    refreshUniversityScheduleOptions();
}

const examList = {
    'anno-1': [
        { id: '1_1', name: 'Algebra e Geometria Lineare' },
        { id: '1_2', name: 'Analisi I' },
        { id: '1_3', name: 'Chimica' },
        { id: '1_4', name: 'Economia applicata all\'Ingegneria' },
        { id: '1_5', name: 'Fisica I' },
        { id: '1_6', name: 'Fondamenti di Informatica' }
    ],
    'anno-2': [
        { id: '2_1', name: 'Analisi II' },
        { id: '2_2', name: 'Architettura Internet' },
        { id: '2_3', name: 'Elettrotecnica' },
        { id: '2_4', name: 'Fisica II' },
        { id: '2_5', name: 'Programmazione orientata agli oggetti' },
        { id: '2_6', name: 'Sistemi Operativi' },
        { id: '2_7', name: 'Teoria dei Segnali' }
    ],
    'anno-3': [
        { id: '3_1', name: 'Automatica' },
        { id: '3_2', name: 'Calcolatori Elettronici' },
        { id: '3_3', name: 'Comunicazioni Digitali' },
        { id: '3_4', name: 'Databases and Web Programming' },
        { id: '3_5', name: 'Elettronica' },
        { id: '3_6', name: 'IoT Systems and Technologies' }
    ],
    'anno-scelta': [
        { id: 's_1', name: 'Audio Processing' }
    ]
};

function initExams() {
    Object.keys(examList).forEach(containerKey => {
        const container = document.getElementById(`container-${containerKey}`);
        if (!container) return;
        container.innerHTML = '';

        examList[containerKey].forEach((exam, index) => {
            const saved = loadExamData(exam.id);
            const statusClass = {
                superato: 'exam-status-done',
                preparando: 'exam-status-in-progress',
                bocciato: 'exam-status-failed'
            }[saved.status] || 'exam-status-todo';

            container.innerHTML += `
                <div id="exam-row-${exam.id}" class="exam-row ${statusClass} min-w-0 p-3 rounded-2xl border transition-all duration-200 flex items-center justify-between space-x-2">
                    <div class="exam-name min-w-0 flex-grow pr-2">
                        <h4 class="break-words font-semibold text-[#f7f0eb] text-xs sm:text-sm">${exam.name}</h4>
                    </div>
                    <div class="exam-controls flex items-center space-x-2 shrink-0">
                        <select id="status-${exam.id}" onchange="updateExamStatus(this, '${exam.id}')" class="bg-[#2b2321] text-[#f7f0eb] text-[11px] rounded-xl px-2 py-1 border border-[#e2b4bd]/20 focus:outline-none focus:border-[#e8c2ca]">
                            <option value="da_fare" ${saved.status === 'da_fare' ? 'selected' : ''}>Da Fare</option>
                            <option value="preparando" ${saved.status === 'preparando' ? 'selected' : ''}>In Corso ❄️</option>
                            <option value="superato" ${saved.status === 'superato' ? 'selected' : ''}>Passato ✨</option>
                        </select>
                        <div class="exam-grade flex items-center space-x-1 bg-[#2b2321]/80 px-2 py-1 rounded-xl border border-[#e2b4bd]/20">
                            <input id="grade-${exam.id}" type="text" value="${saved.grade}" oninput="saveExamData('${exam.id}')" placeholder="--" class="w-7 text-center bg-transparent text-xs font-bold text-[#e8c2ca] focus:outline-none" maxlength="3">
                            <span class="text-[10px] text-[#9c8a80] font-semibold">/30</span>
                        </div>
                    </div>
                </div>
            `;
        });
    });
}

// --- RACCOLTA RICETTE ---
const defaultRecipeCategories = [
    { id: 'colazione', name: 'Colazione', recipes: [] },
    { id: 'pranzo', name: 'Pranzo', recipes: [] },
    { id: 'cena', name: 'Cena', recipes: [] }
];
let recipeCategoryFormOpen = false;
let activeRecipeFormId = null;
let activeRecipeEditId = null;
let activeRecipePhotoRemoved = false;
const openRecipeCategoryIds = new Set();
const collapsedRecipeIds = new Set();

function loadRecipeCategories() {
    try {
        const saved = localStorage.getItem('lifehub_recipe_categories');
        if (!saved) return defaultRecipeCategories.map(category => ({ ...category }));
        const categories = JSON.parse(saved);
        return Array.isArray(categories) ? categories : defaultRecipeCategories.map(category => ({ ...category }));
    } catch (error) {
        return defaultRecipeCategories.map(category => ({ ...category }));
    }
}

function saveRecipeCategories(categories) {
    try {
        localStorage.setItem('lifehub_recipe_categories', JSON.stringify(categories));
        return true;
    } catch (error) {
        showRecipeStatus('Spazio di archiviazione insufficiente. Prova con una foto più piccola.');
        return false;
    }
}

function escapeRecipeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

function showRecipeStatus(message) {
    const status = document.getElementById('recipe-status');
    if (!status) return;
    status.innerText = message;
    status.classList.remove('hidden');
}

function renderRecipes() {
    const container = document.getElementById('recipe-categories');
    const categoryForm = document.getElementById('recipe-category-form');
    if (!container) return;

    if (categoryForm) categoryForm.classList.toggle('hidden', !recipeCategoryFormOpen);
    const categories = loadRecipeCategories();
    container.innerHTML = categories.map(category => `
        <section class="recipe-category-surface p-4 space-y-3">
            <div class="flex items-start gap-3">
                <div class="min-w-0 flex-1">
                    <button type="button" aria-expanded="${openRecipeCategoryIds.has(category.id)}" aria-controls="recipe-category-panel-${category.id}" onclick="toggleRecipeCategory(this, '${category.id}')" class="recipe-category-toggle group flex w-full items-center justify-between gap-3 text-left">
                        <h4 class="font-cloud font-bold text-sm text-[#f3d5b5]">${escapeRecipeHTML(category.name)}</h4>
                        <i class="fa-solid fa-chevron-down text-[10px] text-[#9c8a80] transition-transform duration-500 ${openRecipeCategoryIds.has(category.id) ? 'rotate-180' : ''}"></i>
                    </button>
                    <div id="recipe-category-panel-${category.id}" aria-hidden="${!openRecipeCategoryIds.has(category.id)}" class="recipe-category-panel ${openRecipeCategoryIds.has(category.id) ? 'is-open' : ''}">
                        <div ${openRecipeCategoryIds.has(category.id) ? '' : 'inert'} class="recipe-category-panel-inner space-y-3">
                            <div class="space-y-2">
                                ${(category.recipes || []).map(recipe => renderRecipeCard(category, recipe)).join('')}
                            </div>
                            <button type="button" onclick="toggleRecipeForm('${category.id}')" class="recipe-add-trigger text-xs font-bold text-[#e8c2ca] active:scale-95">
                                <i class="fa-solid fa-plus mr-1.5"></i> Aggiungi Ricetta
                            </button>
                            <form onsubmit="addRecipe(event, '${category.id}')" class="recipe-entry-form ${activeRecipeFormId === category.id ? 'space-y-2' : 'hidden'}">
                                <div class="recipe-form-fields grid grid-cols-[minmax(0,1fr)_88px] gap-2 items-start">
                                    <div class="space-y-2 min-w-0">
                                        <input id="recipe-title-${category.id}" type="text" maxlength="80" required placeholder="Titolo della ricetta" class="w-full p-3 cozy-input rounded-xl text-[#f7f0eb] text-sm focus:outline-none placeholder-[#9c8a80]">
                                        <textarea id="recipe-description-${category.id}" rows="3" maxlength="2000" placeholder="Descrizione e ingredienti" class="w-full p-3 cozy-input rounded-xl text-[#f7f0eb] text-sm focus:outline-none resize-y placeholder-[#9c8a80]"></textarea>
                                    </div>
                                    <label for="recipe-photo-${category.id}" class="recipe-photo-picker relative w-[88px] aspect-square rounded-xl border border-dashed border-[#e2b4bd]/30 bg-[#1c1817]/50 flex flex-col items-center justify-center gap-1 overflow-hidden cursor-pointer text-[#c7b3a6]">
                                        <img id="recipe-photo-preview-${category.id}" alt="Anteprima foto" class="hidden absolute inset-0 w-full h-full object-cover">
                                        <span id="recipe-photo-placeholder-${category.id}" class="flex flex-col items-center gap-1 text-[10px]"><i class="fa-regular fa-image text-lg text-[#e8c2ca]"></i>Foto</span>
                                        <input id="recipe-photo-${category.id}" type="file" accept="image/*" onchange="previewRecipePhoto(this, '${category.id}')" class="sr-only">
                                    </label>
                                </div>
                                <button type="submit" class="bg-[#e8c2ca] text-[#1c1817] text-xs font-bold px-4 py-2 rounded-xl active:scale-95">Salva Ricetta</button>
                            </form>
                        </div>
                    </div>
                </div>
                <button type="button" onclick="deleteRecipeCategory('${category.id}')" aria-label="Elimina sezione ${escapeRecipeHTML(category.name)}" title="Elimina sezione" class="recipe-category-delete shrink-0 w-8 h-8 rounded-full text-[#c7b3a6] hover:text-rose-300 hover:bg-rose-900/20 active:scale-90 transition-all">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        </section>
    `).join('');
}

function toggleRecipeCategory(button, categoryId) {
    const isOpen = button.getAttribute('aria-expanded') !== 'true';
    const panel = document.getElementById(`recipe-category-panel-${categoryId}`);
    if (!panel) return;

    button.setAttribute('aria-expanded', String(isOpen));
    panel.setAttribute('aria-hidden', String(!isOpen));
    panel.classList.toggle('is-open', isOpen);
    panel.firstElementChild?.toggleAttribute('inert', !isOpen);
    button.querySelector('i')?.classList.toggle('rotate-180', isOpen);
    if (isOpen) openRecipeCategoryIds.add(categoryId);
    else openRecipeCategoryIds.delete(categoryId);
}

function renderRecipeCard(category, recipe) {
    if (activeRecipeEditId === recipe.id) {
        return `
            <form onsubmit="saveEditedRecipe(event, '${category.id}', '${recipe.id}')" class="recipe-edit-form p-3.5 space-y-3">
                <div class="grid grid-cols-[minmax(0,1fr)_112px] gap-3 items-start">
                    <div class="min-w-0 space-y-2">
                        <input id="edit-recipe-title-${recipe.id}" type="text" maxlength="80" required value="${escapeRecipeHTML(recipe.title)}" aria-label="Titolo della ricetta" class="w-full p-3 cozy-input rounded-xl text-[#f7f0eb] text-sm focus:outline-none">
                        <textarea id="edit-recipe-description-${recipe.id}" rows="4" maxlength="2000" aria-label="Descrizione della ricetta" class="w-full p-3 cozy-input rounded-xl text-[#f7f0eb] text-sm focus:outline-none resize-y">${escapeRecipeHTML(recipe.description || '')}</textarea>
                    </div>
                    <div class="space-y-2">
                        <div class="relative w-28 h-28 rounded-xl border border-[#e8c2ca]/20 bg-[#1c1817]/50 overflow-hidden">
                            <img id="recipe-photo-preview-${recipe.id}" src="${recipe.photo || ''}" alt="Anteprima foto" class="${recipe.photo ? '' : 'hidden'} w-full h-full object-cover">
                            <span id="recipe-photo-placeholder-${recipe.id}" class="${recipe.photo ? 'hidden' : ''} absolute inset-0 flex flex-col items-center justify-center gap-1 text-[10px] text-[#c7b3a6]"><i class="fa-regular fa-image text-lg text-[#e8c2ca]"></i>Nessuna foto</span>
                        </div>
                        <label for="edit-recipe-photo-${recipe.id}" class="block text-center bg-[#382d2a] text-[#e8c2ca] text-[10px] font-semibold px-2 py-2 rounded-lg cursor-pointer">Cambia foto</label>
                        <input id="edit-recipe-photo-${recipe.id}" type="file" accept="image/*" onchange="previewRecipePhoto(this, '${recipe.id}')" class="sr-only">
                        <button type="button" onclick="removeEditedRecipePhoto('${recipe.id}')" class="w-full text-[10px] text-[#c7b3a6] hover:text-rose-300">Rimuovi foto</button>
                    </div>
                </div>
                <div class="flex gap-2">
                    <button type="submit" class="bg-[#d6e0e7] text-[#1c1817] text-xs font-bold px-4 py-2 rounded-xl active:scale-95">Salva modifiche</button>
                    <button type="button" onclick="cancelRecipeEdit()" class="bg-[#382d2a] text-[#e8c2ca] text-xs font-semibold px-4 py-2 rounded-xl active:scale-95">Annulla</button>
                </div>
            </form>
        `;
    }

    const isCollapsed = collapsedRecipeIds.has(recipe.id);
    return `
        <article class="recipe-card">
            <button type="button" aria-expanded="${!isCollapsed}" aria-controls="recipe-panel-${recipe.id}" onclick="toggleRecipeCard(this, '${recipe.id}')" class="recipe-card-toggle">
                <h5 class="font-cloud font-bold text-base text-[#f3d5b5] break-words text-left">${escapeRecipeHTML(recipe.title)}</h5>
                <i class="fa-solid fa-chevron-down text-[10px] text-[#9c8a80] transition-transform duration-300 ${isCollapsed ? '' : 'rotate-180'}"></i>
            </button>
            <div id="recipe-panel-${recipe.id}" aria-hidden="${isCollapsed}" class="recipe-card-panel ${isCollapsed ? '' : 'is-open'}">
                <div ${isCollapsed ? 'inert' : ''} class="recipe-card-panel-inner">
                    <div class="recipe-card-body ${recipe.photo ? 'has-photo' : 'no-photo'}">
                        <div class="recipe-card-content space-y-2">
                            ${recipe.description ? `
                                <p class="text-sm text-[#d9ccbf] leading-relaxed whitespace-pre-wrap break-words ${recipe.description.length > 140 ? 'recipe-description-collapsed' : ''}">${escapeRecipeHTML(recipe.description)}</p>
                                ${recipe.description.length > 140 ? '<button type="button" onclick="toggleRecipeDescription(this)" class="text-xs font-bold text-[#e8c2ca]">Mostra tutto</button>' : ''}
                            ` : '<p class="text-xs text-[#9c8a80]">Nessuna descrizione.</p>'}
                        </div>
                        ${recipe.photo ? `<img src="${recipe.photo}" alt="${escapeRecipeHTML(recipe.title)}" class="recipe-card-photo rounded-xl border border-[#e8c2ca]/20 shadow-md">` : ''}
                    </div>
                    <div class="recipe-card-actions">
                        <button type="button" onclick="startRecipeEdit('${recipe.id}')" aria-label="Modifica ${escapeRecipeHTML(recipe.title)}" title="Modifica ricetta" class="w-8 h-8 rounded-full bg-[#1c1817]/45 text-[#c7b3a6] hover:text-[#e8c2ca] transition-colors">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button type="button" onclick="deleteRecipe('${category.id}', '${recipe.id}')" aria-label="Elimina ${escapeRecipeHTML(recipe.title)}" title="Elimina ricetta" class="w-8 h-8 rounded-full bg-[#1c1817]/45 text-[#c7b3a6] hover:text-rose-300 transition-colors">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            </div>
        </article>
    `;
}

function toggleRecipeCard(button, recipeId) {
    const isOpen = button.getAttribute('aria-expanded') !== 'true';
    const panel = document.getElementById(`recipe-panel-${recipeId}`);
    if (!panel) return;

    button.setAttribute('aria-expanded', String(isOpen));
    panel.setAttribute('aria-hidden', String(!isOpen));
    panel.classList.toggle('is-open', isOpen);
    panel.firstElementChild?.toggleAttribute('inert', !isOpen);
    button.querySelector('i')?.classList.toggle('rotate-180', isOpen);
    if (isOpen) collapsedRecipeIds.delete(recipeId);
    else collapsedRecipeIds.add(recipeId);
}

function toggleRecipeCategoryForm() {
    recipeCategoryFormOpen = !recipeCategoryFormOpen;
    renderRecipes();
    if (recipeCategoryFormOpen) document.getElementById('recipe-category-name')?.focus();
}

function cancelRecipeCategoryForm() {
    recipeCategoryFormOpen = false;
    const form = document.getElementById('recipe-category-form');
    form?.reset();
    renderRecipes();
}

function addRecipeCategory(event) {
    event.preventDefault();
    const input = document.getElementById('recipe-category-name');
    const name = input?.value.trim();
    if (!name) return;

    const categories = loadRecipeCategories();
    const categoryId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    categories.push({ id: categoryId, name, recipes: [] });
    if (!saveRecipeCategories(categories)) return;

    recipeCategoryFormOpen = false;
    renderRecipes();
}

function toggleRecipeForm(categoryId) {
    activeRecipeFormId = activeRecipeFormId === categoryId ? null : categoryId;
    renderRecipes();
    if (activeRecipeFormId) document.getElementById(`recipe-title-${categoryId}`)?.focus();
}

function deleteRecipe(categoryId, recipeId) {
    if (!window.confirm('Vuoi eliminare questa ricetta?')) return;
    const categories = loadRecipeCategories();
    const category = categories.find(item => item.id === categoryId);
    if (!category) return;
    category.recipes = (category.recipes || []).filter(recipe => recipe.id !== recipeId);
    if (saveRecipeCategories(categories)) renderRecipes();
}

function startRecipeEdit(recipeId) {
    activeRecipeEditId = recipeId;
    activeRecipePhotoRemoved = false;
    collapsedRecipeIds.delete(recipeId);
    renderRecipes();
    document.getElementById(`edit-recipe-title-${recipeId}`)?.focus();
}

function cancelRecipeEdit() {
    activeRecipeEditId = null;
    activeRecipePhotoRemoved = false;
    renderRecipes();
}

async function saveEditedRecipe(event, categoryId, recipeId) {
    event.preventDefault();
    const title = document.getElementById(`edit-recipe-title-${recipeId}`)?.value.trim();
    const description = document.getElementById(`edit-recipe-description-${recipeId}`)?.value.trim() || '';
    const photoInput = document.getElementById(`edit-recipe-photo-${recipeId}`);
    if (!title) return;

    document.getElementById('recipe-status')?.classList.add('hidden');
    try {
        const categories = loadRecipeCategories();
        const category = categories.find(item => item.id === categoryId);
        const recipe = category?.recipes.find(item => item.id === recipeId);
        if (!recipe) return;
        if (photoInput?.files?.[0]) recipe.photo = await resizeImageFile(photoInput.files[0]);
        else if (activeRecipePhotoRemoved) recipe.photo = '';
        recipe.title = title;
        recipe.description = description;
        if (!saveRecipeCategories(categories)) return;
        activeRecipeEditId = null;
        activeRecipePhotoRemoved = false;
        renderRecipes();
    } catch (error) {
        showRecipeStatus(error.message || 'Non è stato possibile modificare la ricetta.');
    }
}

function removeEditedRecipePhoto(recipeId) {
    if (activeRecipeEditId !== recipeId) return;
    activeRecipePhotoRemoved = true;
    const preview = document.getElementById(`recipe-photo-preview-${recipeId}`);
    const placeholder = document.getElementById(`recipe-photo-placeholder-${recipeId}`);
    const input = document.getElementById(`edit-recipe-photo-${recipeId}`);
    if (preview) preview.classList.add('hidden');
    if (placeholder) placeholder.classList.remove('hidden');
    if (input) input.value = '';
}

function toggleRecipeDescription(button) {
    const description = button.previousElementSibling;
    const isCollapsed = description.classList.toggle('recipe-description-collapsed');
    button.innerText = isCollapsed ? 'Mostra tutto' : 'Mostra meno';
}

function deleteRecipeCategory(categoryId) {
    const categories = loadRecipeCategories();
    const category = categories.find(item => item.id === categoryId);
    if (!category || !window.confirm(`Eliminare la sezione "${category.name}" e tutte le sue ricette?`)) return;

    const remainingCategories = categories.filter(item => item.id !== categoryId);
    if (!saveRecipeCategories(remainingCategories)) return;
    if (activeRecipeFormId === categoryId) activeRecipeFormId = null;
    renderRecipes();
}

function previewRecipePhoto(input, categoryId) {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        const preview = document.getElementById(`recipe-photo-preview-${categoryId}`);
        const placeholder = document.getElementById(`recipe-photo-placeholder-${categoryId}`);
        if (!preview || !placeholder) return;
        preview.src = reader.result;
        preview.classList.remove('hidden');
        placeholder.classList.add('hidden');
        if (activeRecipeEditId === categoryId) activeRecipePhotoRemoved = false;
    };
    reader.readAsDataURL(file);
}

function resizeImageFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Impossibile leggere l’immagine.'));
        reader.onload = () => {
            if (typeof reader.result !== 'string') {
                reject(new Error('Impossibile leggere l’immagine.'));
                return;
            }
            const image = new Image();
            image.onerror = () => reject(new Error('Il file selezionato non è un’immagine valida.'));
            image.onload = () => {
                if (!image.width || !image.height) {
                    reject(new Error('Il file selezionato non è un’immagine valida.'));
                    return;
                }
                const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);
                const context = canvas.getContext('2d');
                if (!context) {
                    reject(new Error('Impossibile elaborare l’immagine.'));
                    return;
                }
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                try {
                    resolve(canvas.toDataURL('image/jpeg', 0.75));
                } catch (error) {
                    reject(new Error('Impossibile elaborare l’immagine.'));
                }
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

async function addRecipe(event, categoryId) {
    event.preventDefault();
    const titleInput = document.getElementById(`recipe-title-${categoryId}`);
    const descriptionInput = document.getElementById(`recipe-description-${categoryId}`);
    const photoInput = document.getElementById(`recipe-photo-${categoryId}`);
    const title = titleInput?.value.trim();
    if (!title) return;

    const status = document.getElementById('recipe-status');
    status?.classList.add('hidden');
    try {
        const photo = photoInput?.files?.[0] ? await resizeImageFile(photoInput.files[0]) : '';
        const categories = loadRecipeCategories();
        const category = categories.find(item => item.id === categoryId);
        if (!category) return;
        category.recipes.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            title,
            description: descriptionInput?.value.trim() || '',
            photo
        });
        if (!saveRecipeCategories(categories)) return;
        activeRecipeFormId = null;
        renderRecipes();
    } catch (error) {
        showRecipeStatus(error.message || 'Non è stato possibile aggiungere la ricetta.');
    }
}

// GESTIONE CAMBIO TAB
let sectionSwitchGeneration = 0;

function switchTab(tabName) {
    closeWorkoutZoom();
    if (tabName === 'allenamento') tabName = 'gym';
    const homeBg = document.getElementById('home-bg');
    const navigationTabName = ['gym', 'peso', 'alimentazione', 'ricette'].includes(tabName) ? 'altro' : tabName;
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('text-[#e8c2ca]');
        btn.classList.add('text-[#9c8a80]');
    });
    
    const activeTab = document.getElementById(`tab-${navigationTabName}`);
    if (activeTab) {
        activeTab.classList.remove('text-[#9c8a80]');
        activeTab.classList.add('text-[#e8c2ca]');
    }

    const currentActiveSec = document.querySelector('main > section.active-section');
    const targetSection = document.getElementById(`sec-${tabName}`);

    if (currentActiveSec === targetSection) return;
    const switchGeneration = ++sectionSwitchGeneration;

    if (currentActiveSec) {
        currentActiveSec.classList.remove('active-section');
        setTimeout(() => {
            if (sectionSwitchGeneration !== switchGeneration) return;
            document.querySelectorAll('main > section.tab-section').forEach(section => {
                if (section !== targetSection) {
                    section.classList.remove('active-section');
                    section.classList.add('hidden');
                }
            });
            showNewSection(targetSection, tabName, homeBg, switchGeneration);
        }, 180);
    } else {
        document.querySelectorAll('main > section.tab-section').forEach(section => {
            if (section !== targetSection) {
                section.classList.remove('active-section');
                section.classList.add('hidden');
            }
        });
        showNewSection(targetSection, tabName, homeBg, switchGeneration);
    }
}

function showNewSection(targetSection, tabName, homeBg, switchGeneration) {
    const appContent = document.getElementById('app-content');
    if (appContent) appContent.classList.toggle('home-dashboard-active', tabName === 'home');
    if (appContent) appContent.classList.toggle('non-home-dashboard-active', tabName !== 'home');
    document.body.classList.toggle('non-home-dashboard-active', tabName !== 'home');
    document.getElementById('home-background-controls')?.classList.toggle('hidden', tabName !== 'home');
    if (tabName !== 'home') {
        showHomeBackgroundStatus('');
        setHomeBackgroundPreviewExpanded(false);
    }

    if (targetSection) {
        targetSection.classList.remove('hidden');
        setTimeout(() => {
            if (sectionSwitchGeneration === switchGeneration) {
                targetSection.classList.add('active-section');
            }
        }, 20);
    }

    if (homeBg) homeBg.style.display = 'block';

    if(tabName === 'home') {
        updateDateTime();
        initHomeDashboard();
    } else if (tabName === 'alimentazione') {
        initMealPlanner();
    } else if (tabName === 'peso') {
        initWeightTracker();
    } else if (tabName === 'gym') {
        renderGymCalendar();
        initWorkoutPlanner();
    } else {
        if(tabName === 'diario') {
            selectDiaryDate(activeDiaryDate);
            renderPhotoGalleries();
        }
        else if(tabName === 'spese') {
            renderShoppingList();
        }
        else if(tabName === 'ricette') {
            renderRecipes();
        }
    }
}

// Avvio automatico
document.addEventListener('DOMContentLoaded', () => {
    if (window.indexedDB) {
        const request = window.indexedDB.deleteDatabase('lifehub_monster_gallery');
        request.onerror = () => showBackupStatus('Impossibile eliminare i dati della vecchia raccolta foto.');
        request.onblocked = () => showBackupStatus('Chiudi le altre schede dell’app per eliminare i dati della vecchia raccolta foto.');
    }

    document.addEventListener('keydown', event => {
        const lightbox = document.getElementById('home-image-lightbox');
        if (!lightbox || lightbox.classList.contains('hidden')) return;
        if (event.key === 'Escape') {
            closeHomeImage();
        } else if (event.key === '+' || event.key === '=') {
            event.preventDefault();
            changeHomeImageZoom(0.25);
        } else if (event.key === '-') {
            event.preventDefault();
            changeHomeImageZoom(-0.25);
        } else if (event.key === '0') {
            setHomeImageZoom(1);
        }
    });
    document.addEventListener('click', event => {
        const controls = document.getElementById('home-background-controls');
        const button = document.getElementById('home-background-button');
        const settings = document.getElementById('home-background-settings');
        if (!controls || !button || !settings || !(event.target instanceof Node) || controls.contains(event.target)) return;
        hideHomeAccentPresetEditors();
        setHomeBackgroundPreviewExpanded(false);
        button.setAttribute('aria-expanded', 'false');
        settings.classList.add('hidden');
    });
    initTrashDates();
    initExams();
    initUniversitySchedule();
    initHomeBackgroundPositionPreview();
    loadHomeBackground();
    renderGymCalendar();
    initWeather();
    initMoodTracker();
    switchTab('home');
});