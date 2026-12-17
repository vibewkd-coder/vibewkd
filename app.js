(() => {
  const $ = (id) => document.getElementById(id);

  const greetingEl = $('greeting');
  const clockEl = $('clock');
  const dateEl = $('date');
  const themeBtn = $('themeBtn');
  const taskInput = $('taskInput');
  const addTaskBtn = $('addTaskBtn');
  const taskList = $('taskList');
  const doneCountEl = $('doneCount');
  const totalCountEl = $('totalCount');
  const doneBar = $('doneBar');
  const notesEl = $('notes');
  const saveState = $('saveState');
  const notePreview = $('notePreview');
  const timerDisplay = $('timerDisplay');
  const timerStart = $('timerStart');
  const timerReset = $('timerReset');
  const timerMode = $('timerMode');
  const focusCountEl = $('focusCount');
  const footerQuote = $('footerQuote');

  const STORAGE = {
    tasks: 'vibewkd_tasks',
    notes: 'vibewkd_notes',
    theme: 'vibewkd_theme',
    focus: 'vibewkd_focus',
    focusDate: 'vibewkd_focus_date'
  };

  const quotes = [
    'Keep it simple. Make it work.',
    'Small progress is still progress.',
    'Build. Learn. Ship.',
    'One bug at a time.',
    'Focus beats luck.',
    'Code. Vibe. Repeat.',
    'Make it clean. Make it yours.'
  ];

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }

  // Theme
  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.body.dataset.theme = next;
    try { localStorage.setItem(STORAGE.theme, next); } catch (_) {}
    themeBtn.textContent = next === 'light' ? '◑ Theme' : '◐ Theme';
  }
  applyTheme((() => { try { return localStorage.getItem(STORAGE.theme); } catch (_) { return 'dark'; } })() || 'dark');
  themeBtn.addEventListener('click', () => {
    applyTheme(document.body.dataset.theme === 'light' ? 'dark' : 'light');
  });

  // Clock / greeting
  const welcomeTitle = $('welcomeTitle');
  let portalWelcomeActive = false;
  function updateClock() {
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const hh = String(((h + 11) % 12) + 1).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    clockEl.textContent = hh + ':' + m + ' ' + ampm;

    dateEl.textContent = now.toLocaleDateString(undefined, {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    let greet = 'Hlo';
    if (h < 12) greet = 'Good morning';
    else if (h < 17) greet = 'Good afternoon';
    else greet = 'Good evening';
    greetingEl.textContent = greet + ', vibewkd';
  }
  updateClock();
  setInterval(updateClock, 15000);

  // Small welcome animation when arriving from homepage portal
  try {
    const enteredFromPortal = sessionStorage.getItem('vibewkd_portal_entered') === '1';
    if (enteredFromPortal) {
      sessionStorage.removeItem('vibewkd_portal_entered');
      if (welcomeTitle && (new URLSearchParams(window.location.search).get('view') || localStorage.getItem('vibewkd_view') || 'home') === 'home') {
        portalWelcomeActive = true;
        document.body.classList.add('portal-entered');
        const original = welcomeTitle.innerHTML;
        welcomeTitle.innerHTML = '<span class="welcome-pop">Welcome</span><span class="welcome-rest">, <span class="hero-accent">vibecoder</span>.</span>';
        setTimeout(() => {
          if (welcomeTitle.querySelector('.welcome-pop')) welcomeTitle.innerHTML = original;
          document.body.classList.remove('portal-entered');
          portalWelcomeActive = false;
        }, 1700);
      }
    }
  } catch (_) {}

  // Quote
  footerQuote.textContent = quotes[Math.floor(Math.random() * quotes.length)];

  // Tasks
  let tasks = loadJSON(STORAGE.tasks, []);
  if (!Array.isArray(tasks)) tasks = [];

  function saveTasks() { saveJSON(STORAGE.tasks, tasks); }

  function renderTasks() {
    taskList.innerHTML = '';
    if (!tasks.length) {
      const li = document.createElement('li');
      li.className = 'empty-tasks';
      li.textContent = 'No tasks yet. Add one small thing to start.';
      taskList.appendChild(li);
    } else {
      tasks.forEach((task) => {
        const li = document.createElement('li');
        li.className = 'task-item' + (task.done ? ' done' : '');

        const check = document.createElement('input');
        check.type = 'checkbox';
        check.className = 'task-check';
        check.checked = !!task.done;
        check.addEventListener('change', () => {
          task.done = check.checked;
          saveTasks();
          renderTasks();
        });

        const text = document.createElement('span');
        text.className = 'task-text';
        text.textContent = task.text;

        const del = document.createElement('button');
        del.className = 'task-del';
        del.type = 'button';
        del.title = 'Delete task';
        del.textContent = '×';
        del.addEventListener('click', () => {
          tasks = tasks.filter((t) => t.id !== task.id);
          saveTasks();
          renderTasks();
        });

        li.append(check, text, del);
        taskList.appendChild(li);
      });
    }

    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    totalCountEl.textContent = String(total);
    doneCountEl.textContent = String(done);
    const pct = total ? Math.round((done / total) * 100) : 0;
    doneBar.style.width = pct + '%';
  }

  function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      text,
      done: false
    });
    taskInput.value = '';
    saveTasks();
    renderTasks();
    taskInput.focus();
  }

  addTaskBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
  });
  renderTasks();

  // Notes
  let saveTimer = null;
  const savedNotes = loadJSON(STORAGE.notes, '');
  notesEl.value = typeof savedNotes === 'string' ? savedNotes : '';

  function updateNotePreview() {
    const t = notesEl.value.trim();
    notePreview.textContent = t ? t.slice(0, 70) + (t.length > 70 ? '...' : '') : 'No notes yet';
  }
  updateNotePreview();

  notesEl.addEventListener('input', () => {
    saveState.textContent = 'Saving...';
    saveState.classList.add('muted');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveJSON(STORAGE.notes, notesEl.value);
      saveState.textContent = 'Saved';
      saveState.classList.add('muted');
      updateNotePreview();
    }, 350);
  });

  // Focus / Pomodoro
  let timerSeconds = 25 * 60;
  let timerRemaining = timerSeconds;
  let timerRunning = false;
  let timerInterval = null;

  function focusDate() {
    try { return localStorage.getItem(STORAGE.focusDate) || ''; } catch (_) { return ''; }
  }
  function getFocusCount() {
    const today = todayKey();
    if (focusDate() !== today) {
      try { localStorage.setItem(STORAGE.focusDate, today); localStorage.setItem(STORAGE.focus, '0'); } catch (_) {}
      return 0;
    }
    try { return parseInt(localStorage.getItem(STORAGE.focus) || '0', 10) || 0; } catch (_) { return 0; }
  }
  function setFocusCount(n) {
    try { localStorage.setItem(STORAGE.focusDate, todayKey()); localStorage.setItem(STORAGE.focus, String(n)); } catch (_) {}
    focusCountEl.textContent = String(n);
  }
  focusCountEl.textContent = String(getFocusCount());

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function renderTimer() {
    timerDisplay.textContent = formatTime(timerRemaining);
    timerStart.textContent = timerRunning ? 'Pause' : 'Start';
  }
  function stopTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    timerInterval = null;
    renderTimer();
  }
  function completeTimer() {
    stopTimer();
    timerRemaining = 0;
    renderTimer();
    if (timerSeconds >= 15 * 60) {
      setFocusCount(getFocusCount() + 1);
      timerMode.textContent = 'Done!';
    } else {
      timerMode.textContent = 'Break done';
    }
    try { if (navigator.vibrate) navigator.vibrate(120); } catch (_) {}
    setTimeout(() => { timerMode.textContent = timerSeconds >= 15 * 60 ? 'Focus' : 'Break'; }, 2000);
  }
  function tick() {
    if (timerRemaining <= 0) { completeTimer(); return; }
    timerRemaining -= 1;
    renderTimer();
    if (timerRemaining <= 0) completeTimer();
  }
  timerStart.addEventListener('click', () => {
    if (timerRunning) { stopTimer(); return; }
    if (timerRemaining <= 0) timerRemaining = timerSeconds;
    timerRunning = true;
    renderTimer();
    timerInterval = setInterval(tick, 1000);
  });
  timerReset.addEventListener('click', () => {
    stopTimer();
    timerRemaining = timerSeconds;
    renderTimer();
  });
  document.querySelectorAll('.chip[data-minutes]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip[data-minutes]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const mins = parseInt(chip.dataset.minutes, 10) || 25;
      timerSeconds = mins * 60;
      timerRemaining = timerSeconds;
      timerMode.textContent = mins <= 5 ? 'Break' : 'Focus';
      stopTimer();
    });
  });
  renderTimer();

  // Terabox card now links to a download page (terabox-download.html).

  // Live discovery panel (random nature/space facts)
  (function initLiveDiscovery() {
    const panel = $('liveDiscovery');
    const iconEl = $('liveIcon');
    const metaEl = $('liveMeta');
    const nameEl = $('liveName');
    const line1El = $('liveLine1');
    const line2El = $('liveLine2');
    const wrap = panel ? panel.closest('.live-panel') : null;
    const imgEl = $('liveImage');
    if (!panel || !iconEl || !metaEl || !nameEl || !line1El || !line2El || !wrap || !imgEl) return;

    // Emoji written as code points so they survive any file encoding.
    const ICON = {
      saturn: String.fromCodePoint(0x1FA90),
      nebula: String.fromCodePoint(0x1F30C),
      comet: String.fromCodePoint(0x2604, 0xFE0F),
      elephant: String.fromCodePoint(0x1F418),
      wolf: String.fromCodePoint(0x1F43A),
      eagle: String.fromCodePoint(0x1F985),
      owl: String.fromCodePoint(0x1F989),
      sunflower: String.fromCodePoint(0x1F33B),
      cactus: String.fromCodePoint(0x1F335),
      wave: String.fromCodePoint(0x1F30A),
      volcano: String.fromCodePoint(0x1F30B),
      forest: String.fromCodePoint(0x1F332),
      butterfly: String.fromCodePoint(0x1F98B),
    };
    const photo = (file) => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file) + '?width=320';

    const items = [
      { meta: 'Space', icon: ICON.saturn, name: 'Saturn', l1: 'A giant planet wrapped in icy rings.', l2: 'Its storms move faster than sound.', img: photo('Saturn_during_Equinox.jpg'), alt: 'Saturn during equinox' },
      { meta: 'Space', icon: ICON.nebula, name: 'Orion Nebula', l1: 'A glowing nursery where new stars are born.', l2: 'Light from it travels for 1,344 years.', img: photo('Orion_Nebula.jpg'), alt: 'Orion Nebula' },
      { meta: 'Space', icon: ICON.comet, name: 'Comet', l1: 'A frozen traveler from the outer solar system.', l2: 'Its tail always points away from the Sun.', img: photo('Comet_Hale-Bopp.jpg'), alt: 'Comet Hale-Bopp' },
      { meta: 'Animal', icon: ICON.elephant, name: 'Elephant', l1: 'Gentle giant with a powerful memory.', l2: 'It can recognize itself in a mirror.', img: photo('African_elephant.jpg'), alt: 'African elephant' },
      { meta: 'Animal', icon: ICON.wolf, name: 'Wolf', l1: 'A smart pack hunter with strong bonds.', l2: 'Howls help the pack stay connected.', img: photo('Grey_wolf.jpg'), alt: 'Grey wolf' },
      { meta: 'Bird', icon: ICON.eagle, name: 'Eagle', l1: 'Sharp-eyed hunter of open skies.', l2: 'It can spot prey from far above.', img: photo('Bald_eagle_about_to_fly_in_Alaska_(2016).jpg'), alt: 'Eagle' },
      { meta: 'Bird', icon: ICON.owl, name: 'Owl', l1: 'Silent flier of the night.', l2: 'Its head can turn an incredible range.', img: photo('Barn_owl_-_Tyto_alba.jpg'), alt: 'Barn owl' },
      { meta: 'Plant', icon: ICON.sunflower, name: 'Sunflower', l1: 'Bright bloom that follows the light.', l2: 'Its seeds spiral in a golden pattern.', img: photo('Sunflower.jpg'), alt: 'Sunflower' },
      { meta: 'Plant', icon: ICON.cactus, name: 'Cactus', l1: 'Desert survivor built to store water.', l2: 'Spines protect it from heat and animals.', img: photo('Saguaro_National_Park_-_Flickr_-_Joe_Parks.jpg'), alt: 'Cactus' },
      { meta: 'Nature', icon: ICON.wave, name: 'Ocean Wave', l1: 'Wind and water dancing together.', l2: 'Waves shape coastlines over time.', img: photo('Ocean_waves.jpg'), alt: 'Ocean wave' },
      { meta: 'Nature', icon: ICON.volcano, name: 'Volcano', l1: "Earth's pressure turning into fire.", l2: 'It can create new land as lava cools.', img: photo('Llaima_Volcano.jpg'), alt: 'Volcano' },
      { meta: 'Nature', icon: ICON.forest, name: 'Pine Forest', l1: 'A quiet green world of tall trees.', l2: 'Forests help clean the air we breathe.', img: photo('Pine_forest.jpg'), alt: 'Pine forest' },
      { meta: 'Nature', icon: ICON.butterfly, name: 'Butterfly', l1: 'A tiny flyer with painted wings.', l2: 'It begins life as a crawling caterpillar.', img: photo('Monarch_Butterfly_Danaus_plexippus_Male_2664px.jpg'), alt: 'Butterfly' },
      { meta: 'Space', icon: String.fromCodePoint(0x1F319), name: 'Moon', l1: 'Earth\'s quiet neighbor in the night sky.', l2: 'Its pull shapes the ocean tides.', img: photo('FullMoon2010.jpg'), alt: 'Full moon' },
      { meta: 'Space', icon: String.fromCodePoint(0x1F30D), name: 'Earth', l1: 'Our blue home floating in space.', l2: 'The only known world with life.', img: photo('The_Blue_Marble_(remastered).jpg'), alt: 'Earth from space' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F42F), name: 'Tiger', l1: 'A powerful cat with striped camouflage.', l2: 'No two tigers have the same stripes.', img: photo('2012_Suedchinesischer_Tiger.JPG'), alt: 'Tiger' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F42C), name: 'Dolphin', l1: 'A playful swimmer with a sharp mind.', l2: 'Dolphins use clicks to map the sea.', img: photo('Tursiops_truncatus_01.jpg'), alt: 'Dolphin' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F427), name: 'Penguin', l1: 'A tuxedo bird built for icy water.', l2: 'Penguins can drink seawater safely.', img: photo('Aptenodytes_forsteri_-Snow_Hill_Island,_Antarctica_-adults_and_juvenile-8.jpg'), alt: 'Penguins' },
      { meta: 'Bird', icon: String.fromCodePoint(0x1F99A), name: 'Peacock', l1: 'A bird that carries a living rainbow.', l2: 'Its feathers shimmer with tiny structures.', img: photo('Paonroue.JPG'), alt: 'Peacock' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F43C), name: 'Panda', l1: 'A bamboo lover with a gentle vibe.', l2: 'Pandas spend most of the day eating.', img: photo('Grosser_Panda.JPG'), alt: 'Panda' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F305), name: 'Sunrise', l1: 'A fresh start painted across the sky.', l2: 'Every sunrise is a new chance.', img: photo('Sunrise_over_the_sea.jpg'), alt: 'Sunrise' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F308), name: 'Rainbow', l1: 'Light split into colors by raindrops.', l2: 'A rainbow is actually a full circle.', img: photo('Double-alaskan-rainbow.jpg'), alt: 'Rainbow' },
      { meta: 'Nature', icon: String.fromCodePoint(0x2728), name: 'Aurora', l1: 'Dancing lights near the poles.', l2: 'Solar wind paints the sky green and purple.', img: photo('Aurora_borealis_over_Eielson_Air_Force_Base,_Alaska.jpg'), alt: 'Aurora borealis' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F33A), name: 'Hibiscus', l1: 'A tropical bloom with bold color.', l2: 'Its flowers can be as wide as a hand.', img: photo('Hibiscus_rosa-sinensis_flower_2.JPG'), alt: 'Hibiscus flower' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1FABC), name: 'Jellyfish', l1: 'A drifting glow in the ocean.', l2: 'Some jellyfish can glow in the dark.', img: photo('Jelly_cc11.jpg'), alt: 'Jellyfish' },
      { meta: 'Space', icon: String.fromCodePoint(0x1F320), name: 'Milky Way', l1: 'Our home galaxy full of stars.', l2: 'It holds hundreds of billions of stars.', img: photo('ESO-VLT-Laser-phot-33a-07.jpg'), alt: 'Milky Way' },
      { meta: 'Space', icon: String.fromCodePoint(0x2600,0xFE0F), name: 'Sun', l1: 'The star that powers our days.', l2: 'Its light takes 8 minutes to reach Earth.', img: photo('The_Sun_in_white_light.jpg'), alt: 'Sun' },
      { meta: 'Space', icon: String.fromCodePoint(0x1FA90), name: 'Mars', l1: 'The red planet with dusty skies.', l2: 'It has the tallest volcano in the solar system.', img: photo('OSIRIS_Mars_true_color.jpg'), alt: 'Mars' },
      { meta: 'Space', icon: String.fromCodePoint(0x1F7E0), name: 'Jupiter', l1: 'A giant world of swirling storms.', l2: 'Its Great Red Spot is a centuries-old storm.', img: photo('Jupiter_and_its_shrunken_Great_Red_Spot.jpg'), alt: 'Jupiter' },
      { meta: 'Space', icon: String.fromCodePoint(0x1F47D), name: 'Black Hole', l1: 'A place where gravity wins everything.', l2: 'Even light cannot escape its pull.', img: photo('Black_hole_-_Messier_87_crop_max_res.jpg'), alt: 'Black hole' },
      { meta: 'Space', icon: String.fromCodePoint(0x1F680), name: 'Rocket', l1: 'A ride from Earth to the stars.', l2: 'Rockets carry dreams beyond the sky.', img: photo('STS120LaunchHiRes-edit1.jpg'), alt: 'Rocket launch' },
      { meta: 'Space', icon: String.fromCodePoint(0x1F6F8), name: 'Saturn Rings', l1: 'Icy rings dancing around a giant.', l2: 'The rings are made of ice and rock.', img: photo('Saturn_from_Cassini_Orbiter_(2004-10-06).jpg'), alt: 'Saturn rings' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F981), name: 'Lion', l1: 'A bold king of the savanna.', l2: 'A lion\'s roar can be heard for miles.', img: photo('020_The_lion_king_Snyggve_in_the_Serengeti_National_Park_Photo_by_Giles_Laurent.jpg'), alt: 'Lion' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F98A), name: 'Fox', l1: 'A clever wanderer of the wild.', l2: 'Foxes use Earth\'s magnetic field to hunt.', img: photo('Vulpes_vulpes_ssp_fulvus.jpg'), alt: 'Fox' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F43B), name: 'Bear', l1: 'A strong guardian of the forest.', l2: 'Bears can run faster than humans.', img: photo('2010-kodiak-bear-1.jpg'), alt: 'Bear' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F98C), name: 'Deer', l1: 'A gentle runner of the woods.', l2: 'Deer can jump high and swim well.', img: photo('White-tailed_deer.jpg'), alt: 'Deer' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F40E), name: 'Horse', l1: 'A graceful spirit of open fields.', l2: 'Horses can sleep standing up.', img: photo('Nokota_Horses_cropped.jpg'), alt: 'Horse' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F993), name: 'Zebra', l1: 'Stripes that stand out in the wild.', l2: 'Every zebra\'s stripe pattern is unique.', img: photo('Plains_Zebra_Equus_quagga.jpg'), alt: 'Zebra' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F992), name: 'Giraffe', l1: 'The tallest walker on Earth.', l2: 'A giraffe\'s tongue can be 50 cm long.', img: photo('Giraffe_Mikumi_National_Park.jpg'), alt: 'Giraffe' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F428), name: 'Koala', l1: 'A sleepy tree hugger from Australia.', l2: 'Koalas nap up to 20 hours a day.', img: photo('Koala_climbing_tree.jpg'), alt: 'Koala' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F422), name: 'Sea Turtle', l1: 'An ancient traveler of the ocean.', l2: 'Sea turtles return to the beach they were born on.', img: photo('Green_turtle_swimming_over_coral_reefs_in_Kona.jpg'), alt: 'Sea turtle' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F433), name: 'Whale', l1: 'A giant singer of the deep sea.', l2: 'Blue whales are the largest animals ever.', img: photo('Humpback_stellwagen_edit.jpg'), alt: 'Whale' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F419), name: 'Octopus', l1: 'A clever shape-shifter of the sea.', l2: 'Octopuses have three hearts.', img: photo('Octopus2.jpg'), alt: 'Octopus' },
      { meta: 'Bird', icon: String.fromCodePoint(0x1F99C), name: 'Parrot', l1: 'A colorful voice of the jungle.', l2: 'Some parrots can mimic human speech.', img: photo('Ara_ararauna_Luc_Viatour.jpg'), alt: 'Parrot' },
      { meta: 'Bird', icon: String.fromCodePoint(0x1F9A9), name: 'Flamingo', l1: 'Pink elegance by the water.', l2: 'Flamingos get their color from their food.', img: photo('Flamingos_Laguna_Colorada.jpg'), alt: 'Flamingos' },
      { meta: 'Bird', icon: String.fromCodePoint(0x1F426), name: 'Hummingbird', l1: 'A tiny jewel that hovers in air.', l2: 'Hummingbirds can flap wings 80 times a second.', img: photo('Archilochus_colubris_-flying_-male-8.jpg'), alt: 'Hummingbird' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F338), name: 'Cherry Blossom', l1: 'Soft petals that celebrate spring.', l2: 'Cherry blossoms bloom for a short, beautiful time.', img: photo('Cherry_blossoms_in_Seattle.jpg'), alt: 'Cherry blossoms' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F33A), name: 'Lotus', l1: 'A calm bloom rising from muddy water.', l2: 'Lotus flowers symbolize peace and growth.', img: photo('Nelumno_nucifera_open_flower_-_botanic_garden_adelaide2.jpg'), alt: 'Lotus flower' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F337), name: 'Tulip', l1: 'A bright cup of spring color.', l2: 'Tulips once were more valuable than gold.', img: photo('Tulip_-_floriade_canberra.jpg'), alt: 'Tulip' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F3D4,0xFE0F), name: 'Mountain', l1: 'A silent giant touching the clouds.', l2: 'Mountains cover about a quarter of Earth.', img: photo('Matterhorn_as_seen_from_Zermatt,_Wallis,_Switzerland,_2012_August.jpg'), alt: 'Mountain' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F4A7), name: 'Waterfall', l1: 'Water falling like a silver curtain.', l2: 'Waterfalls shape valleys over time.', img: photo('Iguazu_Cataratas2.jpg'), alt: 'Waterfall' },
      { meta: 'Nature', icon: String.fromCodePoint(0x26A1), name: 'Lightning', l1: 'A flash of power across the sky.', l2: 'Lightning is hotter than the Sun\'s surface.', img: photo('Lightning3.jpg'), alt: 'Lightning' },
      { meta: 'Nature', icon: String.fromCodePoint(0x2744,0xFE0F), name: 'Snowflake', l1: 'A tiny crystal with perfect detail.', l2: 'No two snowflakes are exactly alike.', img: photo('Snowflake_Detail.jpg'), alt: 'Snowflake' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F3D6,0xFE0F), name: 'Beach', l1: 'Where waves meet golden sand.', l2: 'Beaches are shaped by wind and tides.', img: photo('Manuel_Antonio_National_Park.jpg'), alt: 'Beach' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F420), name: 'Coral Reef', l1: 'An underwater city full of life.', l2: 'Reefs support a quarter of ocean species.', img: photo('Coral_Outcrop_Flynn_Reef.jpg'), alt: 'Coral reef' },
      { meta: 'Nature', icon: String.fromCodePoint(0x1F333), name: 'Forest Path', l1: 'A quiet trail through green calm.', l2: 'A walk in nature can reset your mind.', img: photo('Forest_path_in_Yvelines_-_France.jpg'), alt: 'Forest path' },
      { meta: 'Space', icon: String.fromCodePoint(0x2B50), name: 'Starry Sky', l1: 'A sky full of distant suns.', l2: 'You can see thousands of stars on a clear night.', img: photo('Starsinthesky.jpg'), alt: 'Starry sky' },
      { meta: 'Animal', icon: String.fromCodePoint(0x1F995), name: 'Dinosaur', l1: 'A giant from Earth\'s ancient past.', l2: 'Dinosaurs ruled Earth for millions of years.', img: photo('Dinosauria_montage_2.jpg'), alt: 'Dinosaur' }
    ];

    const FALLBACK_IMG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1d3a34"/><stop offset="1" stop-color="#243b52"/></linearGradient></defs><rect width="320" height="200" fill="url(#g)"/><circle cx="160" cy="100" r="26" fill="none" stroke="#86d9ae" stroke-width="2" opacity=".7"/><path d="M160 84v32M144 100h32" stroke="#86d9ae" stroke-width="2" stroke-linecap="round"/></svg>');

    let last = -1;
    let timerId = null;

    function pick() {
      if (items.length < 2) return 0;
      let idx = Math.floor(Math.random() * items.length);
      if (idx === last) idx = (idx + 1) % items.length;
      last = idx;
      return idx;
    }

    function render(idx, animate) {
      const it = items[idx];
      if (animate) {
        wrap.classList.remove('is-swapping');
        void wrap.offsetWidth;
        wrap.classList.add('is-swapping');
        clearTimeout(render._swapTimer);
        render._swapTimer = setTimeout(() => wrap.classList.remove('is-swapping'), 750);
      } else {
        wrap.classList.remove('is-swapping');
      }
      iconEl.textContent = it.icon;
      metaEl.textContent = it.meta;
      nameEl.textContent = it.name;
      line1El.textContent = it.l1;
      line2El.textContent = it.l2;
      if (it.img) {
        imgEl.alt = it.alt || it.name;
        imgEl.onerror = () => {
          imgEl.onerror = null;
          imgEl.src = FALLBACK_IMG;
        };
        if (imgEl.getAttribute('src') !== it.img) imgEl.src = it.img;
      }
    }

    function showRandom(animate) {
      render(pick(), animate !== false);
    }

    // Refresh on page load (and bfcache restore)
    showRandom(true);
    window.addEventListener('pageshow', () => { showRandom(true); });

    // New discovery every 3 to 5 minutes (randomized interval)
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function scheduleNext() {
      if (reduce) return;
      const ms = 120000; // auto-change every 120s
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        showRandom(true);
        scheduleNext();
      }, ms);
    }
    scheduleNext();
  })();

  // Nav / views
  const navItems = Array.from(document.querySelectorAll('.nav-item[data-view]'));
  const viewSections = Array.from(document.querySelectorAll('[data-view-section]'));
  const viewMeta = {
    home: { title: 'Welcome back, <span class="hero-accent">vibecoder</span>.', sub: 'Your space for study, projects, and focus.' },
    study: { title: 'Study mode, <span class="hero-accent">focus</span>.', sub: 'Timer on, distractions off. One session at a time.' },
    notes: { title: 'Your <span class="hero-accent">notes</span>.', sub: 'Capture ideas, assignments, bugs, and things to learn.' }
  };
  const heroTitle = document.querySelector('.topbar h1');
  const heroSub = document.querySelector('.subhead');

  function setView(view) {
    const next = viewMeta[view] ? view : 'home';
    document.body.dataset.view = next;
    navItems.forEach((b) => b.classList.toggle('active', b.dataset.view === next));
    viewSections.forEach((section) => {
      const views = String(section.dataset.viewSection || '').split(/\s+/).filter(Boolean);
      const show = views.includes(next);
      section.classList.toggle('is-hidden', !show);
    });
    const welcomeAnimating = portalWelcomeActive && next === 'home' && heroTitle && heroTitle.querySelector('.welcome-pop');
    if (heroTitle && viewMeta[next] && !welcomeAnimating) heroTitle.innerHTML = viewMeta[next].title;
    if (heroSub && viewMeta[next]) heroSub.textContent = viewMeta[next].sub;
    try { localStorage.setItem('vibewkd_view', next); } catch (_) {}
    if (next === 'notes') setTimeout(() => notesEl.focus(), 180);
  }

  const contactCard = $('contactCard');
  const openChat = () => {
    if (window.$crisp && typeof window.$crisp.push === 'function') {
      window.$crisp.push(['do', 'chat:open']);
      return true;
    }
    return false;
  };
  if (contactCard) {
    contactCard.addEventListener('click', () => {
      if (openChat()) return;
      // Crisp may still be loading — retry briefly
      let tries = 0;
      const retry = setInterval(() => {
        tries += 1;
        if (openChat() || tries > 10) clearInterval(retry);
      }, 300);
    });
  }

  navItems.forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  let initialView = 'home';
  try { initialView = localStorage.getItem('vibewkd_view') || 'home'; } catch (_) {}
  setView(initialView);


  // Collapsible sidebar (desktop)
  const sidebarToggle = $('sidebarToggle');
  const appEl = document.querySelector('.app');
  function setSidebarCollapsed(collapsed) {
    if (!appEl || !sidebarToggle) return;
    appEl.classList.toggle('sidebar-collapsed', collapsed);
    sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
    sidebarToggle.title = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
    sidebarToggle.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
    const txt = sidebarToggle.querySelector('.sidebar-toggle-text');
    if (txt) txt.textContent = collapsed ? 'Expand' : 'Collapse';
    try { localStorage.setItem('vibewkd_sidebar_collapsed', collapsed ? '1' : '0'); } catch (_) {}
  }
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => setSidebarCollapsed(!appEl.classList.contains('sidebar-collapsed')));
    let savedCollapsed = false;
    try { savedCollapsed = localStorage.getItem('vibewkd_sidebar_collapsed') === '1'; } catch (_) {}
    setSidebarCollapsed(savedCollapsed);
  }
  // Click fire sparkles (small playful effect)
  function spawnClickSpark(x, y) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.createElement('div');
    root.className = 'click-spark';
    root.style.left = x + 'px';
    root.style.top = y + 'px';
    const count = 10;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      if (i % 3 === 0) p.className = 's2';
      if (i % 4 === 0) p.className = 's3';
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.5);
      const dist = 10 + Math.random() * 18;
      p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      p.style.setProperty('--dy', Math.sin(angle) * dist - (6 + Math.random() * 10) + 'px');
      p.style.animationDelay = (Math.random() * 0.03) + 's';
      root.appendChild(p);
    }
    document.body.appendChild(root);
    setTimeout(() => root.remove(), 800);
  }
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    spawnClickSpark(e.clientX, e.clientY);
  }, { passive: true });

})();
