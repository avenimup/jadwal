// 1. DATA JADWAL (Akan dimuat dari Local Storage, jika ada)
let jadwal = JSON.parse(localStorage.getItem('dataJadwal')) || {
    "Senin": [
        { id: Date.now() + 1, waktu: "08:00 - 10:00", kegiatan: "Matematika Dasar", selesai: false },
        { id: Date.now() + 2, waktu: "10:30 - 12:00", kegiatan: "Latihan Coding HTML/CSS", selesai: false }
    ],
    "Selasa": [
        { id: Date.now() + 3, waktu: "09:00 - 11:30", kegiatan: "Belajar JavaScript Dasar", selesai: false }
    ],
    "Rabu": [
        { id: Date.now() + 4, waktu: "08:30 - 10:30", kegiatan: "Fisika/Ilmu Pengetahuan", selesai: false }
    ],
    "Kamis": [],
    "Jumat": [],
    "Sabtu": [],
    "Minggu": [
        { id: Date.now() + 5, waktu: "Sepanjang Hari", kegiatan: "Istirahat Penuh dan Refreshing! 🥳", selesai: false }
    ]
};

const urutanHari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];


// =======================================================
// A. FUNGSI UNTUK ALARM DAN NOTIFIKASI
// =======================================================

let intervalAlarm;

function mintaIzinNotifikasi() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('Izin Notifikasi Diberikan!');
            } else {
                console.warn('Izin Notifikasi Ditolak.');
            }
        });
    }
}

function tampilkanAlarm(kegiatan, waktu) {
    const judul = `⏰ ALARM JADWAL DIMULAI!`;
    const opsi = {
        body: `Waktunya: ${waktu}\nKegiatan: ${kegiatan}`,
        icon: 'https://i.ibb.co/6P2T8sX/calendar-icon.png'
    };
    
    if (Notification.permission === 'granted') {
        new Notification(judul, opsi);
    }

    try {
        const audio = new Audio('https://www.soundjay.com/buttons/beep-01a.mp3'); 
        audio.play();
        
        alert(judul + "\n" + opsi.body); 

    } catch (e) {
        console.error("Gagal memainkan suara alarm:", e);
    }
}

function aturAlarmJadwal() {
    if (intervalAlarm) {
        clearInterval(intervalAlarm);
    }

    intervalAlarm = setInterval(() => {
        const waktuSekarang = new Date();
        const namaHariSekarang = urutanHari[waktuSekarang.getDay()];
        const jamSekarang = waktuSekarang.getHours();
        const menitSekarang = waktuSekarang.getMinutes();

        const kegiatanHariIni = jadwal[namaHariSekarang] || [];

        kegiatanHariIni.forEach(item => {
            if (!item.selesai) {
                const waktuMulaiStr = item.waktu.split(' - ')[0]; 
                const [jamMulai, menitMulai] = waktuMulaiStr.split(':').map(Number);
                
                if (jamSekarang === jamMulai && menitSekarang === menitMulai) {
                    tampilkanAlarm(item.kegiatan, item.waktu);
                }
            }
        });
    }, 60000); 
}


// =======================================================
// B. FUNGSI UTAMA MANAJEMEN JADWAL
// =======================================================

function simpanJadwal() {
    localStorage.setItem('dataJadwal', JSON.stringify(jadwal));
    
    // Perbarui alarm setelah data disimpan
    aturAlarmJadwal();
}

function tandaiSelesai(hari, itemId) {
    const itemIndex = jadwal[hari].findIndex(item => item.id == itemId);
    if (itemIndex > -1) {
        jadwal[hari][itemIndex].selesai = !jadwal[hari][itemIndex].selesai;
        simpanJadwal();
        tampilkanJadwalLengkap();
        tampilkanJadwalHariIni();
    }
}

function tambahJadwalBaru() {
    const hari = document.getElementById('input-hari').value;
    const waktu = document.getElementById('input-waktu').value.trim();
    const kegiatan = document.getElementById('input-kegiatan').value.trim();

    if (!waktu || !kegiatan) {
        alert("Waktu dan Kegiatan tidak boleh kosong!");
        return;
    }

    const itemBaru = {
        id: Date.now(), 
        waktu: waktu,
        kegiatan: kegiatan,
        selesai: false
    };

    jadwal[hari].push(itemBaru);
    
    simpanJadwal();
    tampilkanJadwalLengkap();
    tampilkanJadwalHariIni();

    document.getElementById('input-waktu').value = '';
    document.getElementById('input-kegiatan').value = '';
    alert(`Jadwal baru di hari ${hari} berhasil ditambahkan! Alarm sudah diatur.`);
}

function hapusJadwal(hari, itemId) {
    if (confirm("Yakin ingin menghapus jadwal ini?")) {
        jadwal[hari] = jadwal[hari].filter(item => item.id != itemId);
        
        simpanJadwal();
        tampilkanJadwalLengkap();
        tampilkanJadwalHariIni();
    }
}


// --- Fungsi Tampilan Lengkap ---
function tampilkanJadwalLengkap() {
    const tbody = document.querySelector('#tabel-jadwal tbody');
    tbody.innerHTML = '';
    const hariSekarang = urutanHari[new Date().getDay()];

    for (const namaHari of Object.keys(jadwal)) {
        const kegiatanHariIni = jadwal[namaHari];

        if (kegiatanHariIni.length === 0) {
             const tr = document.createElement('tr');
             tr.className = namaHari === hariSekarang ? 'highlight-hari' : '';
             tr.innerHTML = `<td colspan="5">${namaHari} - Tidak ada jadwal</td>`;
             tbody.appendChild(tr);
             continue;
        }

        kegiatanHariIni.forEach((item, index) => {
            const tr = document.createElement('tr');
            
            if (namaHari === hariSekarang) {
                tr.classList.add('highlight-hari');
            }

            if (item.selesai) {
                tr.style.textDecoration = 'line-through';
                tr.style.opacity = '0.7';
            }

            let htmlBaris = '';

            if (index === 0) {
                htmlBaris += `<td rowspan="${kegiatanHariIni.length}">${namaHari}</td>`;
            }

            htmlBaris += `<td>${item.waktu}</td>`;
            htmlBaris += `<td>${item.kegiatan}</td>`;

            htmlBaris += `
                <td>
                    <input 
                        type="checkbox" 
                        ${item.selesai ? 'checked' : ''} 
                        onclick="tandaiSelesai('${namaHari}', ${item.id})"
                    >
                </td>`;

            htmlBaris += `
                <td>
                    <button 
                        onclick="hapusJadwal('${namaHari}', ${item.id})"
                        >
                        Hapus
                    </button>
                </td>`;


            tr.innerHTML = htmlBaris;
            tbody.appendChild(tr);
        });
    }
}


// --- Fungsi Tampilan Hari Ini ---
function tampilkanJadwalHariIni() {
    const hariIniEl = document.getElementById('nama-hari');
    const jadwalHariIniEl = document.getElementById('jadwal-hari-ini');
    
    const hariIndex = new Date().getDay(); 
    const namaHari = urutanHari[hariIndex];
    
    hariIniEl.textContent = namaHari;
    const kegiatanHariIni = jadwal[namaHari]; 

    jadwalHariIniEl.innerHTML = '';

    if (kegiatanHariIni && kegiatanHariIni.length > 0) {
        kegiatanHariIni.forEach(item => {
            const p = document.createElement('p');
            const status = item.selesai ? '✅ Selesai' : '⏳ Belum';
            
            p.textContent = `${item.waktu} — ${item.kegiatan} (${status})`;
            if (item.selesai) {
                p.style.textDecoration = 'line-through';
                p.style.opacity = '0.8';
            }
            jadwalHariIniEl.appendChild(p);
        });
    } else {
        jadwalHariIniEl.innerHTML = '<p>Tidak ada jadwal terperinci hari ini.</p>';
    }
}

// --- Fungsi Inisialisasi (MEMULAI SEMUA) ---
function inisialisasi() {
    // 1. Minta Izin Notifikasi dan Atur Alarm
    mintaIzinNotifikasi(); 
    aturAlarmJadwal();

    // 2. Isi dropdown hari pada form input
    const selectHari = document.getElementById('input-hari');
    
    urutanHari.forEach(hari => {
        const option = document.createElement('option');
        option.value = hari;
        option.textContent = hari;
        selectHari.appendChild(option);
    });

    // 3. Pasang Event Listener
    document.getElementById('btn-tambah-jadwal').addEventListener('click', tambahJadwalBaru);

    // 4. Tampilkan data awal
    tampilkanJadwalHariIni();
    tampilkanJadwalLengkap();
}

// Jalankan inisialisasi ketika halaman selesai diload
document.addEventListener('DOMContentLoaded', inisialisasi);