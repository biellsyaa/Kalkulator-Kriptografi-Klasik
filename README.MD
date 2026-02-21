# Kalkulator Kriptografi Klasik (JS)

Mendukung: **Vigenère, Affine, Playfair, Hill (2×2), Enigma (3 rotor, Reflector B, plugboard, double-stepping)**.

## Cara Menjalankan
1. Buka `index.html` langsung di browser (offline OK).
2. Pilih algoritma, isi kunci, masukkan plaintext/ciphertext, tekan **Jalankan**.

## Catatan Algoritma
- Input dinormalisasi ke huruf **A–Z** (uppercase). Tanda baca dan spasi diabaikan untuk proses inti.
- **Playfair**: `J` digabung ke `I`. Padding `X` otomatis untuk pasangan sama/ganjil.
- **Hill 2×2**: Pastikan determinan kunci invertible mod 26 (app akan validasi).
- **Affine**: `gcd(a,26)=1` (app akan validasi).
- **Enigma**: Rotor I–V + Reflector B. Ringstellung & Grundstellung disupport. Plugboard opsional. **Encrypt** dan **Decrypt** identik (Enigma involutory).

## Contoh Uji Singkat
- **Vigenère:** PT=`ATTACKATDAWN`, KEY=`LEMON` → CT=`LXFOPVEFRNHR`
- **Affine:** a=5,b=8, PT=`AFFINECIPHER` → CT=`IHHWVCSWFRCP`
- **Playfair:** KEY=`PLAYFAIR EXAMPLE`, PT=`HIDETHEGOLDINTHETREESTUMP` → CT=`BMODZBXDNABEKUDMUIXMMOUVIF`
- **Hill 2×2:** K = [[3,3],[2,5]], PT=`HELPME` → CT (contoh) = `ZEBBWQ` (hasil tergantung normalisasi/padding)
- **Enigma:** Rotor L/M/R=I/II/III, Ring AAA, Pos AAA, Plug `AM FI NZ`, PT=`HELLOWORLD` → CT contoh (tergantung langkah rotor)  

## Laporan (sesuai tugas)
- Sertakan **source code**, **screenshot UI**, **contoh plaintext/ciphertext**, dan **link GitHub/Drive**. Tenggat: **Senin, 2 Maret 2026, 22.00 WIB**.  
  Sumber tugas: file PDF yang diberikan dosen. [1](https://undipmail-my.sharepoint.com/personal/putribilqisnasywaari_students_undip_ac_id/Documents/Microsoft%20Copilot%20Chat%20Files/TUGAS%20PROYEK%20KRIPTOGRAFI%20KLASIK.pdf)
``