// Konfigurasi koneksi database Supabase (PostgreSQL)
// Setelah menjalankan isi schema.sql di SQL Editor Supabase,
// semua proyek dari admin.html otomatis tersinkron ke semua HP.
window.ZAM_CONFIG = {
  SUPABASE_URL: "https://vwbbhxuyleesjtpezxet.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_e-cPp1g1ih4V7LGLdRIbCw_AHFPPyCr",
  TABLE_NAME: "projects",
  // Nomor WhatsApp untuk tombol kontak (tanpa tanda +)
  WHATSAPP_NUMBER: "628816948387",
  // Optional: passcode sederhana untuk membuka admin.html (kosongkan jika tidak perlu)
  ADMIN_PIN: ""
};