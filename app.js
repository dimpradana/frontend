// app.js
const API_URL = 'http://127.0.0.1:8000/api/warga/';
const wargaContainer = document.getElementById('wargaContainer');
const wargaForm = document.getElementById('wargaForm');
const authTokenInput = document.getElementById('authToken');

// Fungsi untuk merender satu card warga
function renderWargaCard(warga) {
    const card = document.createElement('div');
    card.className = 'warga-card';

    card.innerHTML = `
        <h3>${warga.nama_lengkap}</h3>
        <p><strong>NIK:</strong> ${warga.nik}</p>
        <p><strong>Alamat:</strong> ${warga.alamat}</p>
        <p><strong>No. Telepon:</strong> ${warga.no_telepon || '-'}</p>
        <p><strong>Tanggal Registrasi:</strong> ${new Date(warga.tanggal_registrasi).toLocaleString('id-ID')}</p>
    `;

    return card;
}

// Fungsi untuk memuat daftar warga dari API (GET)
function loadWargaList() {
    wargaContainer.innerHTML = '<div class="loading">Memuat data warga...</div>';

    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Gagal memuat data (Status: ${response.status})`);
            }
            return response.json();
        })
        .then(data => {
            wargaContainer.innerHTML = '';

            if (data.results.length === 0) {
                wargaContainer.innerHTML = '<p>Tidak ada data warga terdaftar.</p>';
                return;
            }

            // Tambahkan setiap warga ke container
            data.results.forEach(warga => {
                const card = renderWargaCard(warga);
                wargaContainer.appendChild(card);
            });
        })
        .catch(error => {
            wargaContainer.innerHTML = `<div class="error">${error.message}</div>`;
            console.error('Error:', error);
        });
}

// Fungsi untuk menambah warga baru via API (POST)
function addNewWarga(event) {
    event.preventDefault(); // Mencegah reload halaman

    // Ambil nilai dari form
    const newWarga = {
        nik: document.getElementById('nik').value,
        nama_lengkap: document.getElementById('nama_lengkap').value,
        alamat: document.getElementById('alamat').value,
        no_telepon: document.getElementById('no_telepon').value
    };

    // Ambil token dari input
    const authToken = authTokenInput.value.trim();
    if (!authToken) {
        alert('Masukkan token autentikasi untuk menambah warga!');
        return;
    }

    // Kirim permintaan POST ke API
    fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${authToken}` // Token untuk autentikasi
        },
        body: JSON.stringify(newWarga)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Gagal menyimpan data (Status: ${response.status})`);
        }
        return response.json();
    })
    .then(() => {
        alert('Warga berhasil ditambahkan!');
        wargaForm.reset(); // Kosongkan form
        loadWargaList(); // Refresh daftar warga
    })
    .catch(error => {
        alert('Gagal menambah warga: ' + error.message);
        console.error('Error:', error);
    });
}

// Inisialisasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    // Load daftar warga pertama kali
    loadWargaList();

    // Tambahkan event listener untuk form submit
    wargaForm.addEventListener('submit', addNewWarga);
});