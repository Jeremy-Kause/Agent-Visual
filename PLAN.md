# Software Requirements Specification (SRS): AI Agent Visual Orchestrator

## 1. Pendahuluan
Dokumen ini merangkum spesifikasi dan rencana pengembangan untuk **AI Agent Visual Orchestrator**, sebuah *Control Plane* berbasis web (Visual IDE). Sistem ini dirancang untuk mengelola, memvisualisasikan, dan mengonfigurasi AI Agent yang berjalan di terminal (seperti Antigraviti) menggunakan antarmuka interaktif bergaya *node-based* (mirip LangFlow) yang terhubung secara *real-time*.

---

## 2. Fitur Utama

*   **Drag-and-Drop Flow Builder:** Antarmuka visual untuk merangkai logika agen, *skill*, dan integrasi MCP.
*   **Real-time Telemetry:** Pemantauan langsung proses agen dari terminal ke web (status eksekusi, log, pembentukan rantai pemikiran/langkah).
*   **Two-Way Synchronization:** Web dapat mengirimkan tugas atau konfigurasi baru ke agen di terminal, dan terminal dapat memperbarui tampilan grafis di web.
*   **Auto-Layouting Node:** Penataan otomatis elemen visual menggunakan algoritma (seperti Dagre.js) agar diagram tidak berantakan saat agen membuat tugas baru.
*   **State & Memory Snapshot:** Menyimpan dan memuat ulang status agen atau konfigurasi *flow* tertentu.

---

## 3. Kebutuhan Fungsional (Functional Requirements)

Fungsi-fungsi spesifik yang wajib dapat dijalankan oleh sistem:

| ID | Fitur | Deskripsi Kebutuhan |
| :--- | :--- | :--- |
| **FR-01** | **Manajemen Node** | Sistem harus memungkinkan pengguna menambah, menghapus, dan menyambungkan *node* (Skill, Sub-Agent, MCP, Task). |
| **FR-02** | **Konfigurasi Node** | Pengguna dapat mengklik *node* untuk membuka panel konfigurasi (menulis *system prompt*, mengatur API key, variabel, dll). |
| **FR-03** | **Koneksi WebSocket** | Sistem harus dapat menerima *stream* log dan metrik dari *wrapper* terminal melalui koneksi *real-time*. |
| **FR-04** | **Render Otomatis** | Sistem harus otomatis membuat *node* baru di kanvas ketika menerima perintah pembuatan *task/sub-task* dari agen di terminal. |
| **FR-05** | **Intervensi Manual** | Sistem mengizinkan pengguna untuk menambahkan instruksi/kartu *task* baru ke kanvas yang kemudian dipanggil oleh agen di terminal via MCP. |
| **FR-06** | **Ekspor/Impor** | Sistem dapat mengonversi grafis *flow* menjadi file konfigurasi (JSON/YAML) yang dapat dibaca sebagai status inisialisasi oleh agen terminal. |

---

## 4. Analisis Use Case

### A. Aktor Utama
1.  **AI Developer / User:** Pengguna manusia yang merancang alur kerja, melakukan konfigurasi *tools*, dan memberikan *prompt* arahan awal.
2.  **Terminal Agent:** Entitas AI (misal: Antigraviti) yang mengeksekusi tugas, memanggil MCP, menghasilkan *log*, dan memberikan laporan status.

### B. Daftar Use Case
*   **UC-01: Merancang Flow Awal (User)**
    User membuka web, menarik *node* "Main Agent", menyambungkannya dengan *node* "Database MCP" dan *node* "Web Search Skill", lalu menyimpan konfigurasi tersebut.
*   **UC-02: Memulai Eksekusi (User & Agent)**
    User memberikan *prompt* di terminal. Terminal membaca konfigurasi file yang ditarik dari hasil web, lalu mulai bekerja berdasarkan batasan tersebut.
*   **UC-03: Pelacakan Otomatis (Agent)**
    Saat agent berjalan, agent mengirim sinyal *event* (mulai task, sukses, gagal). Web menerima sinyal ini dan menyorot (memberi warna hijau/kuning/merah) pada *node* yang sedang aktif atau *error*.
*   **UC-04: Injeksi Tugas Dinamis (User)**
    Saat agent sedang bekerja, user mengamati visualisasi dan melihat ada proses yang terlewat. User menekan tombol "Add Task" di web, menulis *"Tolong pastikan kode di-linting sebelum commit"*. Web mengekspos instruksi ini via MCP, yang kemudian dibaca dan disisipkan oleh agent ke dalam antrian tugasnya.

---

## 5. Alur Sistem (System Flow)

### Flow 1: Tahap Inisialisasi & Desain (Web ke Terminal)
1. User menyusun arsitektur agen (*skills*, kepribadian, *sub-agent*, *tools*) via antarmuka UI React Flow.
2. User menekan "Simpan Konfigurasi".
3. Backend memproses graf dan menghasilkan file `agent_config.json`.
4. Di terminal, user menjalankan agen dengan merujuk pada konfigurasi tersebut (contoh: `antigraviti run --config agent_config.json`).
5. Agen di terminal siap dengan kapabilitas dan *constraints* yang didefinisikan dari web.

### Flow 2: Tahap Eksekusi & Visualisasi (Terminal ke Web)
1. User mengetik *prompt* utama/tugas di terminal.
2. Agent mulai merencanakan langkah (*Chain of Thought*).
3. Setiap langkah, agen memicu HTTP POST atau WebSocket *emit* ke Backend web.
4. Backend meneruskan *payload* sinyal ke Frontend via Socket.io.
5. Frontend bereaksi dengan merender *node* langkah kerja secara sekuensial, menyambungkan *edges*, dan mengatur *layout* agar rapi.

### Flow 3: Tahap Intervensi (Web ke Terminal)
1. User memodifikasi parameter atau menambah *node task* langsung dari kanvas web.
2. Web UI mengirim *state* instruksi tersebut ke Backend.
3. Melalui MCP Server atau *polling*, Agent di terminal mendeteksi adanya *state/task* baru dari *Control Plane*.
4. Agent menyesuaikan memori internalnya dan mengeksekusi *task* baru tersebut sesuai prioritas.