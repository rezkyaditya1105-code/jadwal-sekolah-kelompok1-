/**
 * JADWAL SEKOLAH & MANAJEMEN RUANG / LAB (1.1.1 - 3.3.12)
 * Author: Rezky Aditya - Kelompok 1
 */

// Data Referensi
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const TIME_SLOTS = [
  { id: 's1', label: 'Sesi 1', time: '07:00 - 07:45', isBreak: false },
  { id: 's2', label: 'Sesi 2', time: '07:45 - 08:30', isBreak: false },
  { id: 's3', label: 'Sesi 3', time: '08:30 - 09:15', isBreak: false },
  { id: 's4', label: 'Sesi 4', time: '09:15 - 10:00', isBreak: false },
  { id: 'b1', label: 'Istirahat 1', time: '10:00 - 10:20', isBreak: true },
  { id: 's5', label: 'Sesi 5', time: '10:20 - 11:05', isBreak: false },
  { id: 's6', label: 'Sesi 6', time: '11:05 - 11:50', isBreak: false },
  { id: 'b2', label: 'Ishoma', time: '11:50 - 12:45', isBreak: true },
  { id: 's7', label: 'Sesi 7', time: '12:45 - 13:30', isBreak: false },
  { id: 's8', label: 'Sesi 8', time: '13:30 - 14:15', isBreak: false },
  { id: 's9', label: 'Sesi 9', time: '14:15 - 15:00', isBreak: false },
];

const TEACHERS = [
  'Drs. Ahmad Fauzi, M.Pd',
  'Siti Nurhaliza, S.Kom, M.T',
  'Budi Santoso, S.T, M.Cs',
  'Dewi Sartika, S.Pd',
  'Eko Prasetyo, S.Kom',
  'Fitri Handayani, S.Pd',
  'Hendra Gunawan, M.Kom',
  'Irma Suryani, S.Pd',
  'Joko Susilo, M.T',
  'Ratna Sari, S.Kom'
];

const SUBJECTS = [
  'Pemrograman Web & Mobile',
  'Basis Data & Cloud DB',
  'Administrasi Infrastruktur Jaringan',
  'Keamanan Jaringan & Cyber Security',
  'Desain Grafis & UI/UX',
  'Internet of Things (IoT)',
  'Pemrograman Berorientasi Objek',
  'Kecerdasan Buatan (AI Basics)',
  'Animasi 2D & 3D',
  'Teknologi Layanan Jaringan'
];

const CLASSES = [
  'XII RPL 1', 'XII RPL 2', 'XII TKJ 1', 'XII TKJ 2', 'XII DKV 1',
  'XI RPL 1', 'XI RPL 2', 'XI TKJ 1', 'XI TKJ 2', 'XI DKV 1',
  'X PPLG 1', 'X PPLG 2', 'X TJKT 1', 'X TJKT 2', 'X DKV 1'
];

const BOOKING_STORAGE_KEY = 'schoolScheduleBookingRequests';

// Generate 108 Ruangan dari 1.1.1 sampai 3.3.12
const ROOMS = [];
for (let g = 1; g <= 3; g++) {
  for (let f = 1; f <= 3; f++) {
    for (let r = 1; r <= 12; r++) {
      const roomId = `${g}.${f}.${r}`;
      let roomType = 'Lab Komputer';
      if (g === 1) {
        roomType = r <= 6 ? 'Lab Software / RPL' : 'Lab Jaringan / TKJ';
      } else if (g === 2) {
        roomType = r <= 6 ? 'Lab Multimedia / DKV' : 'Lab Elektronika & IoT';
      } else {
        roomType = r <= 6 ? 'Ruang Teori Interaktif' : 'Lab Riset & Proyek';
      }

      ROOMS.push({
        id: roomId,
        gedung: g,
        lantai: f,
        noRuang: r,
        name: `Ruang ${roomId}`,
        type: roomType,
        kapasitas: 36
      });
    }
  }
}

// Generate Schedule Dataset
// schedules[day][roomId][slotId] = { status, teacher, subject, classGroup, purpose }
const schedules = {};

function initSchedules() {
  DAYS.forEach((day, dayIndex) => {
    schedules[day] = {};
    const assignedClassesBySlot = {};
    TIME_SLOTS.forEach(slot => {
      assignedClassesBySlot[slot.id] = new Set();
    });

    ROOMS.forEach((room, roomIdx) => {
      schedules[day][room.id] = {};

      TIME_SLOTS.forEach((slot, slotIdx) => {
        if (slot.isBreak) return;

        // Pseudo-random deterministic distribution based on indices
        const seed = (dayIndex * 13 + roomIdx * 7 + slotIdx * 11) % 100;
        const status = seed < 48 ? 'ditempati' : seed < 72 ? 'dibooking' : 'kosong';

        if (status === 'ditempati' || status === 'dibooking') {
          // Pastikan satu kelas hanya mendapat satu ruang pada hari dan sesi yang sama.
          const startingClassIndex = status === 'ditempati'
            ? (roomIdx * 2 + slotIdx) % CLASSES.length
            : (roomIdx + 3) % CLASSES.length;
          const assignedClasses = assignedClassesBySlot[slot.id];
          let classGroup = null;

          for (let offset = 0; offset < CLASSES.length; offset++) {
            const candidate = CLASSES[(startingClassIndex + offset) % CLASSES.length];
            if (!assignedClasses.has(candidate)) {
              classGroup = candidate;
              assignedClasses.add(candidate);
              break;
            }
          }

          // Jika semua kelas sudah memiliki ruang, jadikan ruang ini tersedia.
          if (!classGroup) {
            schedules[day][room.id][slot.id] = {
              status: 'kosong',
              teacher: '-',
              subject: '-',
              classGroup: '-',
              purpose: 'Ruangan Siap Digunakan'
            };
            return;
          }

          if (status === 'ditempati') {
            // Status: Ditempati (Guru mengajar, murid belajar)
            const teacher = TEACHERS[(roomIdx + slotIdx) % TEACHERS.length];
            const subject = SUBJECTS[(roomIdx + dayIndex) % SUBJECTS.length];

            schedules[day][room.id][slot.id] = {
              status: 'ditempati',
              teacher: teacher,
              subject: subject,
              classGroup: classGroup,
              purpose: 'KBM / Praktikum Terjadwal'
            };
          } else {
            // Status: Dibooking (Persiapan Ujian / Ekskul / Bimbingan Lomba)
            const teacher = TEACHERS[(roomIdx + dayIndex + 2) % TEACHERS.length];
            const bookingReasons = [
              'Sesi Persiapan Uji Kompetensi Keahlian (UKK)',
              'Ekskul Coding Club & Robotika',
              'Bimbingan LKS Tingkat Provinsi',
              'Pelatihan Sertifikasi Mikrotik / Cisco',
              'Workshop UI/UX Design Figma'
            ];
            const purpose = bookingReasons[(roomIdx + slotIdx) % bookingReasons.length];

            schedules[day][room.id][slot.id] = {
              status: 'dibooking',
              teacher: teacher,
              subject: 'Kegiatan Terjadwal / Khusus',
              classGroup: classGroup,
              purpose: purpose
            };
          }
        } else {
          // Status: Kosong (Available)
          schedules[day][room.id][slot.id] = {
            status: 'kosong',
            teacher: '-',
            subject: '-',
            classGroup: '-',
            purpose: 'Ruangan Siap Digunakan'
          };
        }
      });
    });
  });
}

// App State
let currentDay = DAYS[new Date().getDay() - 1] || DAYS[0];
let currentGedung = 'all';
let currentLantai = 'all';
let currentClass = 'all';
let searchQuery = '';
let currentPage = 1;
const itemsPerPage = 12; // Menampilkan 12 ruangan per page agar tidak lag, dengan tombol page
let renderedUpcomingClassSlotId = null;
let lastUpcomingCheckMinute = '';
let bookingRequests = [];
let bookingStorageError = '';

// DOM Elements
const scheduleBody = document.getElementById('scheduleTableBody');
const scheduleHeader = document.getElementById('scheduleTableHeader');
const dayTabsContainer = document.getElementById('dayTabs');
const filterGedung = document.getElementById('filterGedung');
const filterLantai = document.getElementById('filterLantai');
const filterKelas = document.getElementById('filterKelas');
const searchInput = document.getElementById('searchQuery');
const clockDisplay = document.getElementById('liveClock');
const themeToggle = document.getElementById('themeToggle');
const themeToggleLabel = document.getElementById('themeToggleLabel');
const sidebar = document.getElementById('appSidebar');
const sidebarBrand = document.querySelector('.sidebar-brand');
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebarBackdrop = document.getElementById('sidebarBackdrop');
const sidebarLinks = document.querySelectorAll('.sidebar-link');
const footerYear = document.getElementById('footerYear');
const currentScheduleDate = document.getElementById('currentScheduleDate');
const currentScheduleTime = document.getElementById('currentScheduleTime');
const currentScheduleSession = document.getElementById('currentScheduleSession');
const currentOccupancyList = document.getElementById('currentOccupancyList');

// Counter Elements
const countTotal = document.getElementById('countTotal');
const countDitempati = document.getElementById('countDitempati');
const countDibooking = document.getElementById('countDibooking');
const countKosong = document.getElementById('countKosong');

// Pagination Elements
const pageInfo = document.getElementById('pageInfo');
const btnPrevPage = document.getElementById('btnPrevPage');
const btnNextPage = document.getElementById('btnNextPage');
const showingRange = document.getElementById('showingRange');

// Modal Elements
const modalOverlay = document.getElementById('modalOverlay');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const modalRoomTitle = document.getElementById('modalRoomTitle');
const modalDayTime = document.getElementById('modalDayTime');
const modalStatus = document.getElementById('modalStatus');
const modalSubject = document.getElementById('modalSubject');
const modalTeacher = document.getElementById('modalTeacher');
const modalClass = document.getElementById('modalClass');
const modalPurpose = document.getElementById('modalPurpose');
const btnToggleBooking = document.getElementById('btnToggleBooking');
const bookingNotice = document.getElementById('bookingNotice');
const approvedBookingNotifications = document.getElementById('approvedBookingNotifications');
const adminBookingPanel = document.getElementById('adminBookingPanel');
const pendingBookingList = document.getElementById('pendingBookingList');
const pendingBookingCount = document.getElementById('pendingBookingCount');
const adminBookingEmpty = document.getElementById('adminBookingEmpty');

let activeModalTarget = null;

function getCurrentUserRole() {
  return document.documentElement.dataset.userRole || '';
}

function isValidBookingRequest(booking) {
  return Boolean(
    booking &&
    typeof booking.id === 'string' &&
    DAYS.includes(booking.day) &&
    ROOMS.some(room => room.id === booking.roomId) &&
    TIME_SLOTS.some(slot => slot.id === booking.slotId && !slot.isBreak) &&
    booking.requestedBy === 'saranjana' &&
    ['pending', 'approved'].includes(booking.status) &&
    typeof booking.createdAt === 'string' &&
    Number.isFinite(Date.parse(booking.createdAt)) &&
    typeof booking.notificationSeen === 'boolean'
  );
}

function loadBookingRequests(rawValue) {
  try {
    const storedValue = typeof rawValue === 'undefined'
      ? localStorage.getItem(BOOKING_STORAGE_KEY)
      : rawValue;
    const parsed = storedValue ? JSON.parse(storedValue) : [];
    if (!Array.isArray(parsed) || parsed.some(booking => !isValidBookingRequest(booking))) {
      throw new Error('Stored booking data has an invalid shape.');
    }

    bookingRequests = parsed;
    bookingStorageError = '';
  } catch {
    bookingRequests = [];
    bookingStorageError = 'Data booking tidak dapat dibaca. Jangan hapus data sebelum memeriksa penyimpanan browser.';
  }
}

function saveBookingRequests(nextRequests) {
  if (bookingStorageError) {
    renderBookingPanels();
    return false;
  }

  try {
    localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(nextRequests));
    bookingRequests = nextRequests;
    renderBookingPanels();
    return true;
  } catch {
    bookingStorageError = 'Data booking tidak dapat disimpan. Periksa penyimpanan browser lalu coba lagi.';
    renderBookingPanels();
    return false;
  }
}

function getBookingForSlot(day, roomId, slotId) {
  return bookingRequests.find(booking =>
    booking.day === day &&
    booking.roomId === roomId &&
    booking.slotId === slotId
  );
}

function getEffectiveSlotData(day, roomId, slotId) {
  const booking = getBookingForSlot(day, roomId, slotId);
  const baseData = schedules[day][roomId][slotId];
  if (!booking) return baseData;

  return {
    ...baseData,
    status: booking.status === 'pending' ? 'menunggu' : 'dibooking',
    subject: 'Permohonan Booking Lab',
    teacher: booking.requestedBy,
    classGroup: 'Booking User',
    purpose: booking.status === 'pending'
      ? 'Menunggu persetujuan admin'
      : 'Disetujui oleh admin',
    booking
  };
}

function getBookingDescription(booking) {
  const room = ROOMS.find(item => item.id === booking.roomId);
  const slot = TIME_SLOTS.find(item => item.id === booking.slotId);
  return `${room.name} • ${booking.day} • ${slot.label} (${slot.time})`;
}

function renderUserBookingNotifications() {
  bookingNotice.hidden = true;
  approvedBookingNotifications.replaceChildren();
  if (getCurrentUserRole() !== 'user') return;

  if (bookingStorageError) {
    bookingNotice.dataset.type = 'error';
    bookingNotice.querySelector('.booking-notice-title').textContent = 'Data booking bermasalah';
    approvedBookingNotifications.textContent = bookingStorageError;
    bookingNotice.hidden = false;
    return;
  }

  const unreadApprovals = bookingRequests.filter(booking =>
    booking.status === 'approved' &&
    booking.requestedBy === 'saranjana' &&
    !booking.notificationSeen
  );
  if (unreadApprovals.length === 0) return;

  delete bookingNotice.dataset.type;
  bookingNotice.querySelector('.booking-notice-title').textContent = 'Booking disetujui admin';
  unreadApprovals.forEach(booking => {
    const item = document.createElement('div');
    item.className = 'approved-booking-item';

    const description = document.createElement('span');
    description.textContent = `${getBookingDescription(booking)} telah disetujui.`;

    const dismissButton = document.createElement('button');
    dismissButton.type = 'button';
    dismissButton.className = 'booking-notice-dismiss';
    dismissButton.dataset.dismissBooking = booking.id;
    dismissButton.textContent = 'Tutup';

    item.append(description, dismissButton);
    approvedBookingNotifications.appendChild(item);
  });
  bookingNotice.hidden = false;
}

function renderAdminBookingPanel() {
  const isAdmin = getCurrentUserRole() === 'admin';
  adminBookingPanel.hidden = !isAdmin;
  if (!isAdmin) return;

  pendingBookingList.replaceChildren();
  if (bookingStorageError) {
    pendingBookingCount.textContent = 'Perlu diperiksa';
    adminBookingEmpty.textContent = bookingStorageError;
    adminBookingEmpty.hidden = false;
    return;
  }

  const pending = bookingRequests
    .filter(booking => booking.status === 'pending')
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
  pendingBookingCount.textContent = `${pending.length} menunggu`;
  adminBookingEmpty.textContent = 'Belum ada permintaan booking.';
  adminBookingEmpty.hidden = pending.length > 0;

  pending.forEach(booking => {
    const item = document.createElement('article');
    item.className = 'pending-booking-item';

    const details = document.createElement('div');
    details.className = 'pending-booking-details';

    const roomAndTime = document.createElement('strong');
    roomAndTime.textContent = getBookingDescription(booking);

    const requester = document.createElement('span');
    requester.textContent = `Diajukan oleh: ${booking.requestedBy}`;

    const status = document.createElement('span');
    status.textContent = 'Menunggu persetujuan';

    details.append(roomAndTime, requester, status);

    const approveButton = document.createElement('button');
    approveButton.type = 'button';
    approveButton.className = 'btn-primary';
    approveButton.dataset.approveBooking = booking.id;
    approveButton.textContent = 'Setujui';

    item.append(details, approveButton);
    pendingBookingList.appendChild(item);
  });
}

function renderBookingPanels() {
  renderUserBookingNotifications();
  renderAdminBookingPanel();
}

function approveBooking(bookingId) {
  if (getCurrentUserRole() !== 'admin' || bookingStorageError) return;
  const booking = bookingRequests.find(item => item.id === bookingId && item.status === 'pending');
  if (!booking) return;

  const nextRequests = bookingRequests.map(item => item.id === bookingId
    ? { ...item, status: 'approved', approvedAt: new Date().toISOString(), notificationSeen: false }
    : item
  );
  if (saveBookingRequests(nextRequests)) renderTable();
}

function requestBooking(day, roomId, slotId) {
  if (getCurrentUserRole() !== 'user' || bookingStorageError) return;
  if (getEffectiveSlotData(day, roomId, slotId).status !== 'kosong') return;

  const request = {
    id: `booking-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    day,
    roomId,
    slotId,
    requestedBy: 'saranjana',
    status: 'pending',
    createdAt: new Date().toISOString(),
    notificationSeen: false
  };
  if (saveBookingRequests([...bookingRequests, request])) renderTable();
}

function initializeBookingWorkflow() {
  loadBookingRequests();
  renderBookingPanels();

  bookingNotice.addEventListener('click', event => {
    const button = event.target.closest('[data-dismiss-booking]');
    if (!button || bookingStorageError) return;

    const bookingId = button.dataset.dismissBooking;
    const nextRequests = bookingRequests.map(booking => booking.id === bookingId
      ? { ...booking, notificationSeen: true }
      : booking
    );
    if (saveBookingRequests(nextRequests)) renderBookingPanels();
  });

  adminBookingPanel.addEventListener('click', event => {
    const button = event.target.closest('[data-approve-booking]');
    if (button) approveBooking(button.dataset.approveBooking);
  });

  window.addEventListener('storage', event => {
    if (event.key !== BOOKING_STORAGE_KEY) return;
    loadBookingRequests(event.newValue);
    renderBookingPanels();
    renderTable();
  });
}

function initializeSidebar() {
  function setActiveSidebarLink(hash = window.location.hash || '#overview') {
    const activeLink = Array.from(sidebarLinks).find(link => link.hash === hash);
    if (!activeLink) return;

    sidebarLinks.forEach(link => {
      const isActive = link === activeLink;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function syncSidebarState() {
    const isOpen = document.body.classList.contains('sidebar-open');
    sidebar.inert = window.innerWidth <= 768 && !isOpen;
    sidebarToggle.setAttribute('aria-expanded', String(isOpen));
    sidebarToggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  }

  function closeSidebar(restoreFocus = false) {
    document.body.classList.remove('sidebar-open');
    syncSidebarState();
    if (restoreFocus) sidebarToggle.focus();
  }

  sidebarToggle.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-open');
    syncSidebarState();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) document.body.classList.remove('sidebar-open');
    syncSidebarState();
  });

  sidebarBackdrop.addEventListener('click', () => closeSidebar(true));

  sidebarLinks.forEach(link => {
    link.addEventListener('click', () => {
      setActiveSidebarLink(link.hash);
      closeSidebar();
    });
  });

  sidebarBrand.addEventListener('click', () => {
    setActiveSidebarLink(sidebarBrand.hash);
    closeSidebar();
  });

  window.addEventListener('hashchange', () => setActiveSidebarLink());

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
      closeSidebar(true);
    }
  });

  setActiveSidebarLink();
  syncSidebarState();
}

// Memasang tema tersimpan dan memperbarui label tombol agar menunjukkan pilihan berikutnya.
function initThemeToggle() {
  const savedTheme = localStorage.getItem('schoolScheduleTheme');
  const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = initialTheme;

  function updateThemeToggle(theme) {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const nextThemeLabel = nextTheme === 'dark' ? 'Mode Gelap' : 'Mode Terang';
    const nextThemeIcon = nextTheme === 'dark' ? '☾' : '☀';

    themeToggleLabel.textContent = nextThemeLabel;
    themeToggle.querySelector('.theme-toggle-icon').textContent = nextThemeIcon;
    themeToggle.setAttribute('aria-label', `Aktifkan ${nextThemeLabel.toLowerCase()}`);
  }

  updateThemeToggle(initialTheme);

  // Mengganti tema halaman dan menyimpan pilihan supaya tetap aktif saat dibuka kembali.
  themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem('schoolScheduleTheme', nextTheme);
    updateThemeToggle(nextTheme);
  });
}

// Initialize Live Clock
function startClock() {
  function updateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
    if (clockDisplay) {
      clockDisplay.textContent = now.toLocaleDateString('id-ID', options);
    }
    updateCurrentOccupancy(now);

    const minuteKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`;
    if (currentClass !== 'all' && minuteKey !== lastUpcomingCheckMinute) {
      lastUpcomingCheckMinute = minuteKey;
      if (getUpcomingClassSlotId(now) !== renderedUpcomingClassSlotId) {
        renderTable();
      }
    }
  }
  updateTime();
  setInterval(updateTime, 1000);
}

// Memperbarui daftar ruang dan kelas sesuai hari serta sesi yang sedang berlangsung.
function updateCurrentOccupancy(now = new Date()) {
  const weekdayNames = ['Minggu', ...DAYS];
  const weekdayIndex = now.getDay();
  const dayName = weekdayNames[weekdayIndex];
  const currentMinute = now.getHours() * 60 + now.getMinutes();

  currentScheduleDate.textContent = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  currentScheduleTime.textContent = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  currentOccupancyList.replaceChildren();

  if (weekdayIndex === 0) {
    currentScheduleSession.textContent = 'Hari Minggu • Tidak ada jadwal sekolah';
    currentOccupancyList.innerHTML = '<p class="occupancy-empty">Tidak ada jadwal kelas pada hari Minggu.</p>';
    return;
  }

  const currentSlot = TIME_SLOTS.find(slot => {
    const [start, end] = slot.time.split(' - ').map(time => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    });
    return currentMinute >= start && currentMinute < end;
  });

  if (!currentSlot) {
    currentScheduleSession.textContent = 'Di luar jam pembelajaran';
    currentOccupancyList.innerHTML = '<p class="occupancy-empty">Belum ada sesi pembelajaran aktif saat ini.</p>';
    return;
  }

  currentScheduleSession.textContent = `${dayName} • ${currentSlot.label} (${currentSlot.time})`;

  if (currentSlot.isBreak) {
    currentOccupancyList.innerHTML = `<p class="occupancy-empty">Waktu ${currentSlot.label.toLowerCase()}. Sesi pembelajaran akan diperbarui setelah istirahat.</p>`;
    return;
  }

  const occupiedRooms = ROOMS.flatMap(room => {
    const slotData = getEffectiveSlotData(dayName, room.id, currentSlot.id);
    if (
      slotData.status !== 'ditempati' ||
      (currentClass !== 'all' && slotData.classGroup !== currentClass)
    ) return [];
    return [{ room, slotData }];
  });

  if (occupiedRooms.length === 0) {
    const emptyMessage = currentClass === 'all'
      ? 'Tidak ada ruang yang sedang ditempati pada sesi ini.'
      : `Tidak ada ruang yang sedang ditempati kelas ${currentClass} pada sesi ini.`;
    currentOccupancyList.textContent = '';
    const emptyNotice = document.createElement('p');
    emptyNotice.className = 'occupancy-empty';
    emptyNotice.textContent = emptyMessage;
    currentOccupancyList.appendChild(emptyNotice);
    return;
  }

  occupiedRooms.forEach(({ room, slotData }) => {
    const item = document.createElement('article');
    item.className = 'occupancy-item';

    const roomName = document.createElement('strong');
    roomName.textContent = `Ruang ${room.id}`;

    const className = document.createElement('span');
    className.textContent = slotData.classGroup;

    const subject = document.createElement('small');
    subject.textContent = slotData.subject;

    item.append(roomName, className, subject);
    currentOccupancyList.appendChild(item);
  });
}

// Render Header Columns
function renderTableHeader() {
  let headerHtml = `
    <tr>
      <th class="col-room-header">
        <div>Ruang / Lab</div>
        <span class="time-sub">Gedung 1 - 3 (1.1.1 - 3.3.12)</span>
      </th>
  `;

  TIME_SLOTS.forEach(slot => {
    if (slot.isBreak) {
      headerHtml += `
        <th class="col-break">
          <div>${slot.label}</div>
          <span class="time-sub">${slot.time}</span>
        </th>
      `;
    } else {
      headerHtml += `
        <th>
          <div>${slot.label}</div>
          <span class="time-sub">${slot.time}</span>
        </th>
      `;
    }
  });

  headerHtml += '</tr>';
  scheduleHeader.innerHTML = headerHtml;
}

// Render Day Tabs
function renderDayTabs() {
  dayTabsContainer.innerHTML = '';
  DAYS.forEach(day => {
    const btn = document.createElement('button');
    btn.className = `day-tab ${day === currentDay ? 'active' : ''}`;
    btn.textContent = day;
    btn.addEventListener('click', () => {
      currentDay = day;
      document.querySelectorAll('.day-tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      currentPage = 1;
      renderTable();
    });
    dayTabsContainer.appendChild(btn);
  });
}

// Mengisi pilihan kelas dari daftar yang sama dengan data jadwal.
function renderClassFilter() {
  CLASSES.forEach(className => {
    const option = document.createElement('option');
    option.value = className;
    option.textContent = className;
    filterKelas.appendChild(option);
  });
}

function normalizeSearchText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Kenali pencarian jurusan/kelas agar pencarian memakai semua sesi pada hari aktif.
function getClassSearchCriteria(query) {
  const words = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  const trackWord = words.find(word => ['tkj', 'tjkt', 'rpl', 'dkv', 'pplg'].includes(word));
  if (!trackWord) return null;

  return {
    track: trackWord === 'tjkt' ? 'tkj' : trackWord,
    grade: words.find(word => ['x', 'xi', 'xii'].includes(word)),
    classNumber: words.find(word => ['1', '2'].includes(word))
  };
}

function slotMatchesClassSearch(slot, criteria) {
  if (!criteria || slot.status === 'kosong' || !slot.classGroup) return false;

  const classWords = normalizeSearchText(slot.classGroup)
    .replace(/\btjkt\b/g, 'tkj')
    .split(/\s+/);

  return classWords.includes(criteria.track) &&
    (!criteria.grade || classWords.includes(criteria.grade)) &&
    (!criteria.classNumber || classWords.includes(criteria.classNumber));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function highlightSearchText(value, isClassValue = false) {
  const text = String(value ?? '');
  const query = normalizeSearchText(searchQuery);
  if (!query) return escapeHtml(text);

  const classCriteria = getClassSearchCriteria(searchQuery);
  if (classCriteria && !isClassValue) return escapeHtml(text);

  const terms = query.split(/\s+/).filter(Boolean);
  if (classCriteria && classCriteria.track === 'tkj') {
    terms.push('tkj', 'tjkt');
  }
  const uniqueTerms = [...new Set(terms)].sort((a, b) => b.length - a.length);
  const pattern = uniqueTerms
    .map(term => {
      const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return term.length === 1 ? `\\b${escapedTerm}\\b` : escapedTerm;
    })
    .join('|');
  const matcher = new RegExp(pattern, 'gi');
  let highlightedText = '';
  let lastIndex = 0;
  let match;

  while ((match = matcher.exec(text)) !== null) {
    highlightedText += escapeHtml(text.slice(lastIndex, match.index));
    highlightedText += `<mark class="search-highlight">${escapeHtml(match[0])}</mark>`;
    lastIndex = matcher.lastIndex;
  }

  return highlightedText + escapeHtml(text.slice(lastIndex));
}

// Mencocokkan kata kunci pada data ruang atau satu data jadwal yang sama.
function matchesSearchQuery(room, roomDaySlots, query) {
  const normalizedQuery = normalizeSearchText(query);
  const keywords = normalizedQuery.split(/\s+/).filter(Boolean);
  if (keywords.length === 0) return true;

  // Cari nama jurusan pada semua sesi di hari terpilih; X TJKT juga dihitung sebagai TKJ.
  const classCriteria = getClassSearchCriteria(query);
  if (classCriteria) {
    return Object.values(roomDaySlots).some(slot => slotMatchesClassSearch(slot, classCriteria));
  }

  const searchableValues = [
    room.id,
    room.name,
    room.type,
    `gedung ${room.gedung}`,
    `lantai ${room.lantai}`,
    ...Object.values(roomDaySlots).flatMap(slot => [
      slot.teacher,
      slot.subject,
      slot.classGroup,
      slot.purpose,
      slot.status
    ])
  ].filter(Boolean).map(normalizeSearchText);

  return searchableValues.some(value => {
    if (value.includes(normalizedQuery)) return true;

    const words = value.split(/\s+/);
    return keywords.every(keyword => words.some(word =>
      keyword.length === 1 ? word === keyword : word.startsWith(keyword)
    ));
  });
}

// Filter Rooms
function getFilteredRooms() {
  const normalizedQuery = normalizeSearchText(searchQuery);
  const classSearchCriteria = getClassSearchCriteria(searchQuery);
  const exactRoomMatch = normalizedQuery
    ? ROOMS.find(room =>
      normalizeSearchText(room.id) === normalizedQuery ||
      normalizeSearchText(room.name) === normalizedQuery
    )
    : null;

  return ROOMS.filter(room => {
    // Filter Gedung
    if (currentGedung !== 'all' && room.gedung !== parseInt(currentGedung)) {
      return false;
    }

    // Filter Lantai
    if (currentLantai !== 'all' && room.lantai !== parseInt(currentLantai)) {
      return false;
    }

    // Tampilkan ruangan yang memiliki sesi untuk kelas terpilih pada hari aktif.
    const roomDaySlots = Object.fromEntries(
      TIME_SLOTS
        .filter(slot => !slot.isBreak)
        .map(slot => [slot.id, getEffectiveSlotData(currentDay, room.id, slot.id)])
    );
    if (currentClass !== 'all' && !classSearchCriteria) {
      const hasClassSchedule = Object.values(roomDaySlots).some(slot =>
        slot.classGroup === currentClass && slot.status !== 'kosong'
      );
      if (!hasClassSchedule) {
        return false;
      }
    }

    // Filter Search
    if (searchQuery.trim() !== '') {
      if (exactRoomMatch && room.id !== exactRoomMatch.id) {
        return false;
      }
      if (!exactRoomMatch && !matchesSearchQuery(room, roomDaySlots, searchQuery)) {
        return false;
      }
    }

    return true;
  });
}

function getUpcomingClassSlotId(now = new Date()) {
  if (currentClass === 'all') return null;

  const currentMinute = now.getHours() * 60 + now.getMinutes();
  for (const slot of TIME_SLOTS) {
    if (slot.isBreak) continue;

    const [hours, minutes] = slot.time.split(' - ')[0].split(':').map(Number);
    if (hours * 60 + minutes <= currentMinute) continue;

    const hasUpcomingClass = ROOMS.some(room => {
      const slotData = getEffectiveSlotData(currentDay, room.id, slot.id);
      return slotData.classGroup === currentClass && slotData.status !== 'kosong';
    });
    if (hasUpcomingClass) return slot.id;
  }

  return null;
}

// Update Summary Stats
function updateStats(filteredRooms) {
  let occupiedCount = 0;
  let bookedCount = 0;
  let emptyCount = 0;

  filteredRooms.forEach(room => {
    TIME_SLOTS.filter(slot => !slot.isBreak).forEach(slot => {
      const slotData = getEffectiveSlotData(currentDay, room.id, slot.id);
      if (slotData.status === 'ditempati') occupiedCount++;
      else if (slotData.status === 'dibooking' || slotData.status === 'menunggu') bookedCount++;
      else if (slotData.status === 'kosong') emptyCount++;
    });
  });

  countTotal.textContent = filteredRooms.length + ' Ruang';
  countDitempati.textContent = occupiedCount + ' Sesi';
  countDibooking.textContent = bookedCount + ' Sesi';
  countKosong.textContent = emptyCount + ' Sesi';
}

// Render Table Body
function renderTable() {
  const filteredRooms = getFilteredRooms();
  const classSearchCriteria = getClassSearchCriteria(searchQuery);
  const upcomingClassSlotId = getUpcomingClassSlotId();
  renderedUpcomingClassSlotId = upcomingClassSlotId;
  updateStats(filteredRooms);

  const totalPages = Math.ceil(filteredRooms.length / itemsPerPage) || 1;
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredRooms.length);
  const paginatedRooms = filteredRooms.slice(startIndex, endIndex);

  // Update Pagination Controls
  pageInfo.textContent = `Halaman ${currentPage} dari ${totalPages}`;
  showingRange.textContent = filteredRooms.length > 0 
    ? `Menampilkan ${startIndex + 1} - ${endIndex} dari ${filteredRooms.length} ruangan (Ruang 1.1.1 - 3.3.12)`
    : 'Tidak ada ruangan yang cocok dengan filter';
  btnPrevPage.disabled = currentPage === 1;
  btnNextPage.disabled = currentPage === totalPages || totalPages === 0;

  if (paginatedRooms.length === 0) {
    scheduleBody.innerHTML = `
      <tr>
        <td colspan="${TIME_SLOTS.length + 1}" style="text-align: center; padding: 48px; color: #64748b;">
          <div style="font-size: 16px; font-weight: 600; margin-bottom: 6px;">Data Ruangan Tidak Ditemukan</div>
          <div style="font-size: 13px;">Coba ubah kata kunci pencarian atau sesuaikan filter gedung, lantai, dan status.</div>
        </td>
      </tr>
    `;
    return;
  }

  let bodyHtml = '';

  paginatedRooms.forEach(room => {
    bodyHtml += `<tr>`;

    // Sticky Room Header Cell
    bodyHtml += `
      <td class="col-room">
        <div class="room-badge-container">
          <span class="room-id">${highlightSearchText(`Ruang ${room.id}`)}</span>
          <span class="room-tag">G${room.gedung}.L${room.lantai}</span>
        </div>
        <div class="room-details">${highlightSearchText(room.type)} • Kap. ${room.kapasitas}</div>
      </td>
    `;

    // Slot Cells
    TIME_SLOTS.forEach(slot => {
      if (slot.isBreak) {
        bodyHtml += `
          <td class="cell-break">
            <span>${slot.label}</span>
          </td>
        `;
      } else {
        const slotData = getEffectiveSlotData(currentDay, room.id, slot.id) || { status: 'kosong' };
        if (classSearchCriteria && !slotMatchesClassSearch(slotData, classSearchCriteria)) {
          bodyHtml += '<td class="cell-slot"></td>';
          return;
        }
        const isUpcomingClass = slot.id === upcomingClassSlotId &&
          slotData.classGroup === currentClass &&
          slotData.status !== 'kosong';
        
        let cardContent = '';
        if (slotData.status === 'ditempati') {
          cardContent = `
            <div class="schedule-card status-ditempati${isUpcomingClass ? ' status-upcoming' : ''}" onclick="openModal('${room.id}', '${slot.id}')">
              <div class="card-top">
                <span class="status-badge ${isUpcomingClass ? 'upcoming' : 'ditempati'}">${highlightSearchText(isUpcomingClass ? 'Akan Ditempati' : 'Ditempati')}</span>
                <span style="font-size: 10px; color: ${isUpcomingClass ? 'var(--status-upcoming-text)' : '#991b1b'}; font-weight: 600;">${isUpcomingClass ? 'Sesi Berikutnya' : 'KBM Aktif'}</span>
              </div>
              <div class="card-subject" title="${slotData.subject}">${highlightSearchText(slotData.subject)}</div>
              <div class="card-meta-row">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span title="${slotData.teacher}">${highlightSearchText(slotData.teacher)}</span>
              </div>
              <div class="card-meta-row">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                <strong>${highlightSearchText(slotData.classGroup, true)}</strong>
              </div>
            </div>
          `;
        } else if (slotData.status === 'dibooking') {
          cardContent = `
            <div class="schedule-card status-dibooking${isUpcomingClass ? ' status-upcoming' : ''}" onclick="openModal('${room.id}', '${slot.id}')">
              <div class="card-top">
                <span class="status-badge ${isUpcomingClass ? 'upcoming' : 'dibooking'}">${highlightSearchText(isUpcomingClass ? 'Akan Ditempati' : (slotData.booking ? 'Disetujui Admin' : 'Dibooking'))}</span>
                <span style="font-size: 10px; color: ${isUpcomingClass ? 'var(--status-upcoming-text)' : '#b45309'}; font-weight: 600;">${isUpcomingClass ? 'Sesi Berikutnya' : (slotData.booking ? 'Disetujui' : 'Reserved')}</span>
              </div>
              <div class="card-subject" title="${slotData.purpose}">${highlightSearchText(slotData.purpose)}</div>
              <div class="card-meta-row">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span title="${slotData.teacher}">PJ: ${highlightSearchText(slotData.teacher)}</span>
              </div>
              <div class="card-meta-row">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                <span>${highlightSearchText(slotData.classGroup, true)}</span>
              </div>
            </div>
          `;
        } else if (slotData.status === 'menunggu') {
          cardContent = `
            <div class="schedule-card status-menunggu" onclick="openModal('${room.id}', '${slot.id}')">
              <div class="card-top">
                <span class="status-badge menunggu">Menunggu Admin</span>
                <span style="font-size: 10px; font-weight: 600;">Belum sah</span>
              </div>
              <div class="card-subject">Permintaan booking</div>
              <div class="card-meta-row">
                <span>Diajukan oleh: ${highlightSearchText(slotData.booking.requestedBy)}</span>
              </div>
            </div>
          `;
        } else {
          cardContent = `
            <div class="schedule-card status-kosong" onclick="openModal('${room.id}', '${slot.id}')">
              <div class="empty-room-prompt">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
                <span>${highlightSearchText('Ruang Kosong')}</span>
                <span style="font-size: 10px; opacity: 0.75;">Klik untuk booking</span>
              </div>
            </div>
          `;
        }

        bodyHtml += `<td class="cell-slot">${cardContent}</td>`;
      }
    });

    bodyHtml += `</tr>`;
  });

  scheduleBody.innerHTML = bodyHtml;
}

// Modal Functions
window.openModal = function(roomId, slotId) {
  const room = ROOMS.find(r => r.id === roomId);
  const slot = TIME_SLOTS.find(s => s.id === slotId);
  const data = getEffectiveSlotData(currentDay, roomId, slotId);

  if (!room || !slot || !data) return;

  activeModalTarget = { roomId, slotId, day: currentDay };

  modalRoomTitle.textContent = `Ruang ${room.id} (${room.type})`;
  modalDayTime.textContent = `${currentDay}, ${slot.label} (${slot.time})`;

  let statusBadgeHtml = '';
  btnToggleBooking.hidden = false;
  btnToggleBooking.disabled = false;
  if (data.status === 'ditempati') {
    statusBadgeHtml = '<span class="status-badge ditempati">🔴 Sedang Ditempati (KBM)</span>';
    btnToggleBooking.hidden = true;
  } else if (data.status === 'dibooking') {
    statusBadgeHtml = data.booking
      ? '<span class="status-badge dibooking">✅ Disetujui oleh Admin</span>'
      : '<span class="status-badge dibooking">🟡 Sudah Dibooking</span>';
    btnToggleBooking.hidden = true;
  } else if (data.status === 'menunggu') {
    statusBadgeHtml = '<span class="status-badge menunggu">⏳ Menunggu Persetujuan Admin</span>';
    if (getCurrentUserRole() === 'admin' && !bookingStorageError) {
      btnToggleBooking.textContent = 'Setujui Booking';
      btnToggleBooking.className = 'btn-primary';
    } else if (getCurrentUserRole() === 'admin') {
      btnToggleBooking.textContent = 'Penyimpanan bermasalah';
      btnToggleBooking.className = 'btn-secondary';
      btnToggleBooking.disabled = true;
    } else {
      btnToggleBooking.textContent = 'Menunggu Persetujuan';
      btnToggleBooking.className = 'btn-secondary';
      btnToggleBooking.disabled = true;
    }
  } else {
    statusBadgeHtml = '<span class="status-badge kosong">🟢 Ruang Kosong (Tersedia)</span>';
    if (getCurrentUserRole() === 'user' && !bookingStorageError) {
      btnToggleBooking.textContent = '+ Ajukan Booking';
      btnToggleBooking.className = 'btn-primary';
    } else {
      btnToggleBooking.hidden = true;
    }
  }

  modalStatus.innerHTML = statusBadgeHtml;
  modalSubject.textContent = data.subject || '-';
  modalTeacher.textContent = data.teacher || '-';
  modalClass.textContent = data.classGroup || '-';
  modalPurpose.textContent = data.purpose || '-';

  modalOverlay.classList.add('open');
};

function closeModal() {
  modalOverlay.classList.remove('open');
  activeModalTarget = null;
}

// Toggle or Booking Action
if (btnToggleBooking) {
  btnToggleBooking.addEventListener('click', () => {
    if (!activeModalTarget) return;
    const { roomId, slotId, day } = activeModalTarget;
    const data = getEffectiveSlotData(day, roomId, slotId);
    if (data.status === 'menunggu' && getCurrentUserRole() === 'admin') {
      approveBooking(data.booking.id);
    } else if (data.status === 'kosong' && getCurrentUserRole() === 'user') {
      requestBooking(day, roomId, slotId);
    }
    closeModal();
  });
}

// Event Listeners for Filters
filterGedung.addEventListener('change', (e) => {
  currentGedung = e.target.value;
  currentPage = 1;
  renderTable();
});

filterLantai.addEventListener('change', (e) => {
  currentLantai = e.target.value;
  currentPage = 1;
  renderTable();
});

filterKelas.addEventListener('change', (e) => {
  currentClass = e.target.value;
  currentPage = 1;
  renderTable();
  updateCurrentOccupancy();
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  if (getClassSearchCriteria(searchQuery)) {
    currentClass = 'all';
    filterKelas.value = 'all';
  }
  currentPage = 1;
  renderTable();
});

btnPrevPage.addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage--;
    renderTable();
  }
});

btnNextPage.addEventListener('click', () => {
  currentPage++;
  renderTable();
});

modalCloseBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Initialize Everything
document.addEventListener('DOMContentLoaded', () => {
  initializeSidebar();
  initThemeToggle();
  initSchedules();
  initializeBookingWorkflow();
  startClock();
  footerYear.textContent = new Date().getFullYear();
  renderClassFilter();
  renderTableHeader();
  renderDayTabs();
  renderTable();
});
