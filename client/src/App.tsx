// @ts-nocheck -- Verbatim port of the supplied src/App.jsx; the typed data layer lives in ./cloudSync.ts and server actions.
import React, { useState, useMemo, useEffect } from 'react';
import {
Users, Home, DollarSign, FileText, CheckCircle2, AlertCircle,
Plus, Edit, Trash2, Printer, Download, Shield, Lock, LogOut, UserCheck, TrendingUp, TrendingDown, RefreshCw,
Search, Bell, Menu, X, Upload, Check, Key, Info, RotateCcw, Clock, Sun, Moon
} from 'lucide-react';
import { startCloudSync, useCloudState, useSessionState, setSessionToken, getSessionToken, refreshCloudSync } from './cloudSync';
import SyncStatusBadge from './SyncStatusBadge';
import { api } from './api';
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();

// ==========================================
// LOGO & SEAL COMPONENTS
// ==========================================

const LogoBumiArsakha = ({ className = "h-12", showSubtext = true, isDarkBg = false }) => (
  <div className="inline-flex items-center gap-3 select-none">
    <div className="relative flex items-center justify-center filter drop-shadow-sm">
      <svg className={`${className} aspect-square`} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="90" r="65" fill="#F59E0B" opacity="0.95" />
        <path d="M 20,105 Q 100,75 180,105 C 140,115 60,115 20,105 Z" fill="#15803D" />
        <path d="M 15,120 Q 100,88 185,120 C 150,132 50,132 15,120 Z" fill="#166534" />
        <path d="M 30,102 L 70,68 L 110,102 V 132 H 30 Z" fill="#15803D" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M 60,92 L 100,58 L 140,92 V 128 H 60 Z" fill="#166534" stroke="#FFFFFF" strokeWidth="5" />
        <path d="M 115,95 L 145,70 L 175,95 V 125 H 115 Z" fill="#15803D" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M 135,70 Q 155,30 165,10 Q 180,35 160,60 Z" fill="#22C55E" />
        <path d="M 150,55 Q 178,30 190,15 Q 195,40 168,62 Z" fill="#16A34A" />
      </svg>
    </div>
    <div className="flex flex-col">
      <span className={`text-[10px] font-black uppercase tracking-[0.2em] leading-none ${isDarkBg ? 'text-amber-300' : 'text-emerald-800'}`}>
        PERUMAHAN
      </span>
      <span className={`text-base md:text-xl font-serif font-black uppercase tracking-tight leading-tight ${isDarkBg ? 'text-white' : 'text-slate-900'}`}>
        BUMI ARSAKHA PERMAI
      </span>
      {showSubtext && (
        <span className={`text-[9px] font-semibold tracking-wider ${isDarkBg ? 'text-emerald-100/80' : 'text-slate-500'}`}>
          Lembursawah, Kec. Cicantayan, Sukabumi
        </span>
      )}
    </div>
  </div>
);

const SealStempelOfficial = ({ size = "w-28 h-28", opacity = "opacity-90" }) => (
  <div className={`relative inline-flex items-center justify-center p-1 rounded-full border-2 border-emerald-700 text-emerald-800 bg-emerald-50/20 transform rotate-[-6deg] pointer-events-none select-none ${opacity} ${size}`}>
    <svg className="w-full h-full" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="95" stroke="#15803d" strokeWidth="6" />
      <circle cx="100" cy="100" r="86" stroke="#15803d" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="62" stroke="#15803d" strokeWidth="3" />

      <path id="textPathTop" d="M 25,100 A 75,75 0 1,1 175,100" fill="none" />
      <text fill="#14532d" fontSize="18" fontWeight="900" letterSpacing="3">
        <textPath href="#textPathTop" startOffset="50%" textAnchor="middle">
          PERUMAHAN
        </textPath>
      </text>

      <path id="textPathBottom" d="M 175,100 A 75,75 0 0,1 25,100" fill="none" />
      <text fill="#14532d" fontSize="14" fontWeight="900" letterSpacing="1.5">
        <textPath href="#textPathBottom" startOffset="50%" textAnchor="middle">
          BUMI ARSAKHA PERMAI
        </textPath>
      </text>

      <path d="M 32,100 L 35,93 L 42,93 L 36,88 L 38,81 L 32,85 L 26,81 L 28,88 L 22,93 L 29,93 Z" fill="#15803d" />
      <path d="M 168,100 L 171,93 L 178,93 L 172,88 L 174,81 L 168,85 L 162,81 L 164,88 L 158,93 L 165,93 Z" fill="#15803d" />

      <g transform="translate(45, 60) scale(0.55)">
        <path d="M 30,70 A 45,45 0 0,1 170,70 Z" fill="#15803d" />
        <path d="M 20,80 L 50,55 L 80,80 V 110 H 20 Z" fill="#166534" stroke="#ffffff" strokeWidth="3" />
        <path d="M 50,70 L 100,30 L 150,70 V 110 H 50 Z" fill="#15803d" stroke="#ffffff" strokeWidth="4" />
        <path d="M 120,70 L 150,45 L 180,70 V 110 H 120 Z" fill="#166534" stroke="#ffffff" strokeWidth="3" />
        <path d="M 140,45 Q 160,15 165,0 Q 180,35 160,60 Z" fill="#22c55e" />
        <path d="M 155,35 Q 180,15 190,5 Q 195,25 168,42 Z" fill="#16a34a" />
        <path d="M 10,115 Q 100,85 190,110 C 150,125 70,125 10,115 Z" fill="#14532d" />
      </g>
    </svg>
  </div>
);

// Profil awal tanpa password: password akun hanya tersimpan di database
// server dan tidak pernah dikirim ke browser (login selalu diverifikasi
// server lewat action login).
const INITIAL_USERS = [
  { id: 'usr-00', username: 'superadmin', name: 'SuperAdmin System', role: 'SUPERADMIN' },
  { id: 'usr-01', username: 'cece', name: 'Bapak Cece', role: 'KETUA' },
  { id: 'usr-02', username: 'rahman', name: 'Rahman', role: 'SEKRETARIS' },
  { id: 'usr-03', username: 'yana', name: 'Yana', role: 'BENDAHARA' },
  { id: 'usr-04', username: 'erus', name: 'Erus', role: 'PETUGAS' },
  { id: 'usr-05', username: 'tina', name: 'Tina', role: 'ADMIN' },
  { id: 'usr-06', username: 'budi', name: 'Budi Santoso', role: 'WARGA' },
  { id: 'usr-07', username: 'dewi', name: 'Dewi Lestari', role: 'WARGA' }
];

const INITIAL_HOUSES = [
  { id: 'h-1', block: 'Blok A', number: '01', residentName: 'Budi Santoso', phone: '081234567890', isMandatory: true, collector: 'Erus' },
  { id: 'h-2', block: 'Blok A', number: '02', residentName: 'Dewi Lestari', phone: '081987654321', isMandatory: true, collector: 'Erus' },
  { id: 'h-3', block: 'Blok B', number: '05', residentName: 'Ahmad Subagja', phone: '085712345678', isMandatory: true, collector: 'Erus' }
];

const INITIAL_EXPENSE_CATEGORIES = ['Keamanan & Peronda', 'Kebersihan & Sampah', 'Perbaikan Infrastruktur', 'Acara Warga', 'Administrasi & ATK'];
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

// ============================================================
// PDF RESMI (KWITANSI & LAPORAN) — digambar LANGSUNG dengan
// vektor/teks jsPDF dari data aplikasi, tanpa html2canvas.
//
// Cara lama (meraster elemen HTML dengan html2canvas-pro lalu
// memotong kanvas menjadi halaman) berulang kali gagal di HP
// pengguna dengan "Gagal membuat PDF": pustaka itu melempar
// error saat menemui warna CSS modern Tailwind v4 (color-mix(),
// oklch, gradien berlapis) dan kanvas raksasa laporan panjang
// menabrak batas ukuran kanvas WebView. Menggambar dokumen
// langsung sebagai teks & garis PDF menghilangkan kedua sumber
// kegagalan itu — hasilnya PDF A4 asli yang ringan, teksnya bisa
// diseleksi, dan tampilannya meniru dokumen resmi di layar
// (kop logo, tabel, total, stempel, tanda tangan).
//
// Logo & stempel adalah satu-satunya bagian bergambar: SVG
// kecilnya diraster menjadi PNG mungil (kanvas ≤480px, jauh di
// bawah batas perangkat mana pun). Bila rasterisasi itu pun
// gagal di suatu perangkat, PDF tetap dibuat — hanya tanpa
// gambar logo/stempel — karena kegagalan gambar tidak boleh
// menggagalkan dokumen.
// ============================================================

const PDF_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 200 200" width="480" height="480"><circle cx="100" cy="90" r="65" fill="#F59E0B" opacity="0.95"/><path d="M 20,105 Q 100,75 180,105 C 140,115 60,115 20,105 Z" fill="#15803D"/><path d="M 15,120 Q 100,88 185,120 C 150,132 50,132 15,120 Z" fill="#166534"/><path d="M 30,102 L 70,68 L 110,102 V 132 H 30 Z" fill="#15803D" stroke="#FFFFFF" stroke-width="4"/><path d="M 60,92 L 100,58 L 140,92 V 128 H 60 Z" fill="#166534" stroke="#FFFFFF" stroke-width="5"/><path d="M 115,95 L 145,70 L 175,95 V 125 H 115 Z" fill="#15803D" stroke="#FFFFFF" stroke-width="4"/><path d="M 135,70 Q 155,30 165,10 Q 180,35 160,60 Z" fill="#22C55E"/><path d="M 150,55 Q 178,30 190,15 Q 195,40 168,62 Z" fill="#16A34A"/></svg>`;

const PDF_SEAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 200 200" width="480" height="480"><circle cx="100" cy="100" r="98" fill="#ffffff"/><circle cx="100" cy="100" r="95" stroke="#15803d" stroke-width="6" fill="none"/><circle cx="100" cy="100" r="86" stroke="#15803d" stroke-width="2.5" fill="none"/><circle cx="100" cy="100" r="62" stroke="#15803d" stroke-width="3" fill="none"/><path id="tpT" d="M 25,100 A 75,75 0 1,1 175,100" fill="none"/><text fill="#14532d" font-size="18" font-weight="900" letter-spacing="3" font-family="sans-serif"><textPath xlink:href="#tpT" href="#tpT" startOffset="50%" text-anchor="middle">PERUMAHAN</textPath></text><path id="tpB" d="M 175,100 A 75,75 0 0,1 25,100" fill="none"/><text fill="#14532d" font-size="14" font-weight="900" letter-spacing="1.5" font-family="sans-serif"><textPath xlink:href="#tpB" href="#tpB" startOffset="50%" text-anchor="middle">BUMI ARSAKHA PERMAI</textPath></text><path d="M 32,100 L 35,93 L 42,93 L 36,88 L 38,81 L 32,85 L 26,81 L 28,88 L 22,93 L 29,93 Z" fill="#15803d"/><path d="M 168,100 L 171,93 L 178,93 L 172,88 L 174,81 L 168,85 L 162,81 L 164,88 L 158,93 L 165,93 Z" fill="#15803d"/><g transform="translate(45, 60) scale(0.55)"><path d="M 30,70 A 45,45 0 0,1 170,70 Z" fill="#15803d"/><path d="M 20,80 L 50,55 L 80,80 V 110 H 20 Z" fill="#166534" stroke="#ffffff" stroke-width="3"/><path d="M 50,70 L 100,30 L 150,70 V 110 H 50 Z" fill="#15803d" stroke="#ffffff" stroke-width="4"/><path d="M 120,70 L 150,45 L 180,70 V 110 H 120 Z" fill="#166534" stroke="#ffffff" stroke-width="3"/><path d="M 140,45 Q 160,15 165,0 Q 180,35 160,60 Z" fill="#22c55e"/><path d="M 155,35 Q 180,15 190,5 Q 195,25 168,42 Z" fill="#16a34a"/><path d="M 10,115 Q 100,85 190,110 C 150,125 70,125 10,115 Z" fill="#14532d"/></g></svg>`;

function rasterizeSvgPng(svgMarkup, px) {
  return new Promise((resolve) => {
    let url = '';
    try {
      url = URL.createObjectURL(new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' }));
      const img = new Image();
      const done = (value) => {
        try { URL.revokeObjectURL(url); } catch { /* abaikan */ }
        resolve(value);
      };
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = px;
          c.height = px;
          const g = c.getContext('2d');
          if (!g) { done(null); return; }
          g.drawImage(img, 0, 0, px, px);
          done(c.toDataURL('image/png'));
        } catch { done(null); }
      };
      img.onerror = () => done(null);
      img.src = url;
    } catch { resolve(null); }
  });
}

let pdfArtworkPromise = null;
function getPdfArtwork() {
  if (!pdfArtworkPromise) {
    pdfArtworkPromise = (async () => {
      const [logo, seal] = await Promise.all([
        rasterizeSvgPng(PDF_LOGO_SVG, 480),
        rasterizeSvgPng(PDF_SEAL_SVG, 480),
      ]);
      return { logo, seal };
    })();
  }
  return pdfArtworkPromise;
}

// Mengunduh blob PDF dengan pola tautan blob yang sama seperti
// unduhan backup JSON/CSV aplikasi ini (terbukti jalan di HP).
function downloadPdfBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => { try { URL.revokeObjectURL(url); } catch { /* abaikan */ } }, 4000);
}

const PDF_INK = [15, 23, 42];
const PDF_SLATE_600 = [71, 85, 105];
const PDF_SLATE_500 = [100, 116, 139];
const PDF_SLATE_400 = [148, 163, 184];
const PDF_LINE = [203, 213, 225];
const PDF_HEAD_BG = [241, 245, 249];
const PDF_GREEN_900 = [20, 83, 45];
const PDF_GREEN_800 = [22, 101, 52];
const PDF_GREEN_700 = [21, 128, 61];
const PDF_GREEN_600 = [22, 163, 74];
const PDF_GREEN_200 = [187, 247, 208];
const PDF_GREEN_100 = [220, 252, 231];
const PDF_GREEN_50 = [240, 253, 244];
const PDF_EMERALD_800 = [6, 95, 70];
const PDF_EMERALD_700 = [4, 120, 87];
const PDF_ROSE_700 = [190, 18, 60];

function pdfSetColor(pdf, rgb) {
  pdf.setTextColor(rgb[0], rgb[1], rgb[2]);
}
function pdfText(pdf, text, x, y, opts = {}) {
  pdf.text(String(text ?? ''), x, y, opts);
}

// Kop surat: logo + nama perumahan di kiri (dipakai kwitansi & laporan).
function drawPdfLetterhead(pdf, art, x, y, logoSize, withSubtext) {
  if (art.logo) pdf.addImage(art.logo, 'PNG', x, y, logoSize, logoSize);
  const tx = x + logoSize + 4;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdfSetColor(pdf, PDF_EMERALD_800);
  pdfText(pdf, 'PERUMAHAN', tx, y + logoSize * 0.32, { charSpace: 1.6 });
  pdf.setFont('times', 'bold');
  pdf.setFontSize(logoSize >= 20 ? 14.5 : 12.5);
  pdfSetColor(pdf, PDF_INK);
  pdfText(pdf, 'BUMI ARSAKHA PERMAI', tx, y + logoSize * 0.62);
  if (withSubtext) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdfSetColor(pdf, PDF_SLATE_500);
    pdfText(pdf, 'Lembursawah, Kec. Cicantayan, Sukabumi', tx, y + logoSize * 0.86);
  }
}

// ---------- PDF KWITANSI ----------
async function buildReceiptPdfBlob(receipt, fmt, perihalText) {
  const { jsPDF } = await import('jspdf');
  const art = await getPdfArtwork();
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const bill = receipt.bill || {};
  const house = receipt.house || {};
  const M = 14;
  const frameW = 210 - M * 2;
  const X = M + 8;
  const W = frameW - 16;
  const right = X + W;
  const frameTop = 12;
  let y = frameTop + 8;

  drawPdfLetterhead(pdf, art, X, y, 17, false);
  pdf.setFont('helvetica', 'bolditalic');
  pdf.setFontSize(7.5);
  pdfSetColor(pdf, PDF_GREEN_800);
  pdfText(pdf, 'Bersama Membangun Lingkungan yang Nyaman', right, y + 5, { align: 'right' });
  y += 23;

  // Pita judul
  pdf.setFillColor(PDF_GREEN_900[0], PDF_GREEN_900[1], PDF_GREEN_900[2]);
  pdf.roundedRect(X, y, W, 9.5, 1.6, 1.6, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10.5);
  pdf.setTextColor(255, 255, 255);
  pdfText(pdf, '— KWITANSI TANDA BUKTI PEMBAYARAN —', X + W / 2, y + 6.4, { align: 'center', charSpace: 1.1 });
  y += 15;

  // Rincian dua kolom
  const colR = X + W / 2 + 4;
  const detailRow = (lx, label, value, boldValue) => {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdfSetColor(pdf, PDF_SLATE_500);
    pdfText(pdf, label, lx, y);
    pdf.setFont('courier', boldValue ? 'bold' : 'normal');
    pdf.setFontSize(9.5);
    pdfSetColor(pdf, PDF_INK);
    pdfText(pdf, `: ${value}`, lx + 31, y);
  };
  detailRow(X, 'No. Kwitansi', bill.receiptNo || '-', true);
  detailRow(colR, 'Tanggal', bill.paidAt || '-', false);
  y += 5.6;
  detailRow(X, 'Nama Warga', house.residentName || '-', true);
  detailRow(colR, 'Blok / No. Rumah', `${house.block || ''} No. ${house.number || ''}`, true);
  y += 9;

  // Tabel perihal
  const colNoW = 11;
  const colAmtW = 38;
  const colPerihalX = X + colNoW;
  const colPerihalW = W - colNoW - colAmtW;
  const tableTop = y;
  pdf.setFillColor(PDF_GREEN_100[0], PDF_GREEN_100[1], PDF_GREEN_100[2]);
  pdf.rect(X, y, W, 8, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdfSetColor(pdf, PDF_GREEN_900);
  pdfText(pdf, 'NO.', X + colNoW / 2, y + 5.4, { align: 'center' });
  pdfText(pdf, 'PERIHAL', colPerihalX + 2, y + 5.4);
  pdfText(pdf, 'JUMLAH', right - 2, y + 5.4, { align: 'right' });
  y += 8;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9.5);
  const perihalLines = pdf.splitTextToSize(perihalText, colPerihalW - 4);
  const rowH = Math.max(8.5, perihalLines.length * 4.6 + 3.4);
  pdfSetColor(pdf, PDF_INK);
  pdf.setFont('courier', 'normal');
  pdfText(pdf, '1', X + colNoW / 2, y + 5.6, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  pdf.text(perihalLines, colPerihalX + 2, y + 5.6);
  pdf.setFont('courier', 'bold');
  pdfText(pdf, fmt(bill.amount), right - 2, y + 5.6, { align: 'right' });
  y += rowH;
  pdf.setFillColor(PDF_GREEN_50[0], PDF_GREEN_50[1], PDF_GREEN_50[2]);
  pdf.rect(X, y, W, 8.5, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdfSetColor(pdf, PDF_INK);
  pdfText(pdf, 'Total Pembayaran:', colPerihalX + colPerihalW - 2, y + 5.8, { align: 'right' });
  pdf.setFont('courier', 'bold');
  pdfSetColor(pdf, PDF_GREEN_900);
  pdfText(pdf, fmt(bill.amount), right - 2, y + 5.8, { align: 'right' });
  y += 8.5;
  pdf.setDrawColor(PDF_GREEN_200[0], PDF_GREEN_200[1], PDF_GREEN_200[2]);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(X, tableTop, W, y - tableTop, 1.6, 1.6, 'D');
  y += 9;

  // Blok bawah: lencana lunas + ucapan (kiri), tanda tangan + stempel (kanan)
  const badgeW = 44;
  pdf.setDrawColor(PDF_GREEN_600[0], PDF_GREEN_600[1], PDF_GREEN_600[2]);
  pdf.setLineWidth(0.7);
  pdf.roundedRect(X, y, badgeW, 9, 1.8, 1.8, 'D');
  pdf.setDrawColor(PDF_EMERALD_800[0], PDF_EMERALD_800[1], PDF_EMERALD_800[2]);
  pdf.setLineWidth(0.55);
  pdf.line(X + 4.5, y + 4.6, X + 6.8, y + 6.8);
  pdf.line(X + 6.8, y + 6.8, X + 11.5, y + 2.4);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdfSetColor(pdf, PDF_EMERALD_800);
  pdfText(pdf, 'SUDAH BAYAR', X + 13.5, y + 6.1, { charSpace: 0.6 });
  pdf.setFont('helvetica', 'italic');
  pdf.setFontSize(8);
  pdfSetColor(pdf, PDF_SLATE_500);
  const thanks = pdf.splitTextToSize('Terima kasih atas pembayaran iuran bulanan Anda. Semoga kebersamaan kita selalu terjaga.', 78);
  pdf.text(thanks, X, y + 15.5);

  const sigW = 58;
  const sigX = right - sigW;
  const sigCx = sigX + sigW / 2;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdfSetColor(pdf, PDF_SLATE_600);
  pdfText(pdf, 'Petugas Penerima,', sigCx, y + 1, { align: 'center' });
  if (art.seal) pdf.addImage(art.seal, 'PNG', sigCx - 13, y + 3, 26, 26);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10.5);
  pdfSetColor(pdf, PDF_INK);
  const sigName = String(bill.collectorName || 'Erus');
  pdfText(pdf, sigName, sigCx, y + 33, { align: 'center' });
  const nameW = pdf.getTextWidth(sigName);
  pdf.setDrawColor(PDF_INK[0], PDF_INK[1], PDF_INK[2]);
  pdf.setLineWidth(0.3);
  pdf.line(sigCx - nameW / 2, y + 34.1, sigCx + nameW / 2, y + 34.1);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdfSetColor(pdf, PDF_SLATE_400);
  pdfText(pdf, 'Perumahan Bumi Arsakha Permai', sigCx, y + 38, { align: 'center' });

  const frameBottom = y + 43;
  pdf.setDrawColor(PDF_GREEN_600[0], PDF_GREEN_600[1], PDF_GREEN_600[2]);
  pdf.setLineWidth(0.8);
  pdf.roundedRect(M, frameTop, frameW, frameBottom - frameTop, 3.5, 3.5, 'D');

  return pdf.output('blob');
}

// ---------- PDF LAPORAN KEUANGAN ----------
async function buildReportPdfBlob(report, fmt) {
  const { jsPDF } = await import('jspdf');
  const art = await getPdfArtwork();
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const M = 14;
  const W = 210 - M * 2;
  const right = M + W;
  const pageBottom = 297 - 14;
  let y = 14;

  const ensureSpace = (h) => {
    if (y + h > pageBottom) {
      pdf.addPage();
      y = 14;
    }
  };

  // Kop laporan
  drawPdfLetterhead(pdf, art, M, y, 21, true);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(13.5);
  pdfSetColor(pdf, PDF_INK);
  const titleLines = ['LAPORAN KEUANGAN', 'KAS PERUMAHAN'];
  pdfText(pdf, titleLines[0], right, y + 6, { align: 'right' });
  pdfText(pdf, titleLines[1], right, y + 12.5, { align: 'right' });
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdfSetColor(pdf, PDF_SLATE_600);
  pdfText(pdf, `PERIODE FILTER: ${String(report.periodLabel || '').toUpperCase()}`, right, y + 18.5, { align: 'right' });
  y += 25;
  pdf.setDrawColor(PDF_GREEN_900[0], PDF_GREEN_900[1], PDF_GREEN_900[2]);
  pdf.setLineWidth(0.7);
  pdf.line(M, y, right, y);
  y += 7;

  // Ringkasan tiga kotak
  const boxGap = 4;
  const boxW = (W - boxGap * 2) / 3;
  const summaryBoxes = [
    { label: 'Total Pemasukan:', value: fmt(report.totalIncome), color: PDF_EMERALD_800, fill: null },
    { label: 'Total Pengeluaran:', value: fmt(report.totalExpense), color: PDF_ROSE_700, fill: null },
    { label: 'Saldo Periode Ini:', value: fmt(report.netBalance), color: PDF_EMERALD_800, fill: PDF_GREEN_50 },
  ];
  summaryBoxes.forEach((box, i) => {
    const bx = M + i * (boxW + boxGap);
    if (box.fill) {
      pdf.setFillColor(box.fill[0], box.fill[1], box.fill[2]);
      pdf.roundedRect(bx, y, boxW, 16, 2, 2, 'F');
    }
    pdf.setDrawColor(PDF_LINE[0], PDF_LINE[1], PDF_LINE[2]);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(bx, y, boxW, 16, 2, 2, 'D');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdfSetColor(pdf, PDF_SLATE_500);
    pdfText(pdf, box.label, bx + 4, y + 5.6);
    pdf.setFont('courier', 'bold');
    pdf.setFontSize(12);
    pdfSetColor(pdf, box.color);
    pdfText(pdf, box.value, bx + 4, y + 12.4);
  });
  y += 23;

  // Tabel rincian generik dengan header berulang di setiap halaman.
  const drawSectionTable = (title, emptyText, columns, rows) => {
    ensureSpace(16);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdfSetColor(pdf, PDF_INK);
    pdfText(pdf, title, M, y + 3);
    pdf.setDrawColor(PDF_LINE[0], PDF_LINE[1], PDF_LINE[2]);
    pdf.setLineWidth(0.3);
    pdf.line(M, y + 5, right, y + 5);
    y += 9;
    if (rows.length === 0) {
      ensureSpace(8);
      pdf.setFont('helvetica', 'italic');
      pdf.setFontSize(8.5);
      pdfSetColor(pdf, PDF_SLATE_400);
      pdfText(pdf, emptyText, M, y + 3);
      y += 10;
      return;
    }
    const drawHeader = () => {
      pdf.setFillColor(PDF_HEAD_BG[0], PDF_HEAD_BG[1], PDF_HEAD_BG[2]);
      pdf.rect(M, y, W, 8, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7);
      pdfSetColor(pdf, PDF_SLATE_600);
      let cx = M;
      for (const col of columns) {
        if (col.align === 'right') pdfText(pdf, col.label.toUpperCase(), cx + col.w - 2, y + 5.3, { align: 'right' });
        else pdfText(pdf, col.label.toUpperCase(), cx + 2, y + 5.3);
        cx += col.w;
      }
      y += 8;
    };
    drawHeader();
    for (const row of rows) {
      const cellLines = columns.map((col) => {
        pdf.setFont(col.font || 'helvetica', col.bold ? 'bold' : 'normal');
        pdf.setFontSize(8.5);
        return pdf.splitTextToSize(String(row[col.key] ?? ''), col.w - 4);
      });
      const rowH = Math.max(7.5, Math.max(...cellLines.map((l) => l.length)) * 4.3 + 3);
      if (y + rowH > pageBottom) {
        pdf.addPage();
        y = 14;
        drawHeader();
      }
      let cx = M;
      columns.forEach((col, ci) => {
        pdf.setFont(col.font || 'helvetica', col.bold ? 'bold' : 'normal');
        pdf.setFontSize(8.5);
        pdfSetColor(pdf, col.color || PDF_INK);
        const lines = cellLines[ci] || [''];
        if (col.align === 'right') pdf.text(lines, cx + col.w - 2, y + 5.2, { align: 'right' });
        else pdf.text(lines, cx + 2, y + 5.2);
        cx += col.w;
      });
      y += rowH;
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.2);
      pdf.line(M, y, right, y);
    }
    y += 6;
  };

  drawSectionTable(
    'A. RINCIAN PEMASUKAN KAS',
    'Tidak ada data pemasukan pada periode ini.',
    [
      { key: 'date', label: 'Tanggal', w: 27, font: 'courier', color: PDF_SLATE_500 },
      { key: 'category', label: 'Kategori / Sumber', w: 43, bold: true },
      { key: 'description', label: 'Uraian / Keterangan', w: 74, color: PDF_SLATE_600 },
      { key: 'amount', label: 'Nominal', w: 38, font: 'courier', bold: true, align: 'right', color: PDF_EMERALD_700 },
    ],
    report.incomes.map((inc) => ({
      date: inc.date || '',
      category: inc.category || '',
      description: inc.description || '',
      amount: fmt(inc.amount),
    })),
  );

  y += 4;
  drawSectionTable(
    'B. RINCIAN PENGELUARAN KAS (DISETUJUI)',
    'Tidak ada data pengeluaran pada periode ini.',
    [
      { key: 'date', label: 'Tanggal Realisasi', w: 30, font: 'courier', color: PDF_SLATE_500 },
      { key: 'category', label: 'Kategori', w: 40, bold: true },
      { key: 'description', label: 'Keperluan & Pengaju', w: 74, color: PDF_SLATE_600 },
      { key: 'amount', label: 'Nominal', w: 38, font: 'courier', bold: true, align: 'right', color: PDF_ROSE_700 },
    ],
    report.expenses.map((exp) => ({
      date: exp.realizedDate || exp.requestDate || '',
      category: exp.category || '',
      description: `${exp.purpose || ''} (${exp.applicantName || ''})`,
      amount: fmt(exp.amount),
    })),
  );

  // Tanda tangan & stempel
  ensureSpace(56);
  y += 6;
  pdf.setDrawColor(PDF_LINE[0], PDF_LINE[1], PDF_LINE[2]);
  pdf.setLineWidth(0.3);
  pdf.line(M, y, right, y);
  const sigCols = [
    { label: 'Ketua Perumahan,', name: report.signatures?.ketua || 'Bapak Cece', seal: true },
    { label: 'Sekretaris,', name: report.signatures?.sekretaris || 'Rahman', seal: false },
    { label: 'Bendahara Kas,', name: report.signatures?.bendahara || 'Yana', seal: false },
  ];
  const colW = W / 3;
  sigCols.forEach((col, i) => {
    const cx = M + colW * i + colW / 2;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdfSetColor(pdf, PDF_SLATE_500);
    pdfText(pdf, col.label, cx, y + 8, { align: 'center' });
    if (col.seal && art.seal) pdf.addImage(art.seal, 'PNG', cx - 15, y + 12, 30, 30);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdfSetColor(pdf, PDF_INK);
    pdfText(pdf, col.name, cx, y + 50, { align: 'center' });
    const nw = pdf.getTextWidth(col.name);
    pdf.setDrawColor(PDF_INK[0], PDF_INK[1], PDF_INK[2]);
    pdf.setLineWidth(0.3);
    pdf.line(cx - nw / 2, y + 51.2, cx + nw / 2, y + 51.2);
  });

  return pdf.output('blob');
}

// Label periode untuk kolom Perihal kwitansi: selalu memuat bulan DAN tahun.
// Kwitansi yang dibuka dari daftar tagihan hanya membawa nama bulan,
// sehingga tahun ditambahkan dari periodYear bila belum tercantum.
const receiptPerihal = (bill) => {
  const pm = String(bill?.periodMonth || '').trim();
  if (!pm) return '';
  if (/\d{4}/.test(pm)) return pm;
  const yr = bill?.periodYear ? String(bill.periodYear).trim() : '';
  return yr ? `${pm} ${yr}` : pm;
};

export function App() {
  const [currentUser, setCurrentUser] = useSessionState('currentUser', null);
  // TEMA TAMPILAN: cerah / gelap (tersimpan per perangkat)
  const [theme, setTheme] = useSessionState('theme', (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(timer);
  }, []);

  // PENYIMPANAN & SINKRONISASI DATA (AUTOSAVE KE CLOUD + CADANGAN LOKAL)
  useEffect(() => { void startCloudSync(); }, []);

  // Sesi lama dari versi sebelum token sesi tidak punya token: arahkan
  // sekali ke halaman masuk agar pengguna login ulang dan mendapat token.
  useEffect(() => {
    if (currentUser && !getSessionToken()) {
      setCurrentUser(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [users, setUsers] = useCloudState('users', INITIAL_USERS);
  const [houses, setHouses] = useCloudState('houses', INITIAL_HOUSES);
  const [bills, setBills] = useCloudState('bills', []);
  const [incomes, setIncomes] = useCloudState('incomes', []);
  const [expenseRequests, setExpenseRequests] = useCloudState('expenseRequests', []);
  const [categories, setCategories] = useCloudState('categories', INITIAL_EXPENSE_CATEGORIES);
  const [auditLogs, setAuditLogs] = useCloudState('auditLogs', []);
  const [cashSettlements, setCashSettlements] = useCloudState('cashSettlements', []);
  const [notifications, setNotifications] = useCloudState('notifications', []);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [dismissedComputed, setDismissedComputed] = useSessionState('notifDismissed', []);
  const [pdfBusy, setPdfBusy] = useState('');
  const [pdfError, setPdfError] = useState('');

  // SEARCH STATES
  const [houseSearchQuery, setHouseSearchQuery] = useState('');
  const [iuranSearchQuery, setIuranSearchQuery] = useState('');
  const [backupFeedback, setBackupFeedback] = useState(null);
  const [iuranBackupFeedback, setIuranBackupFeedback] = useState(null);
  const houseFileInputRef = React.useRef(null);
  const iuranFileInputRef = React.useRef(null);
  const [rekonsiliasiBackupFeedback, setRekonsiliasiBackupFeedback] = useState(null);
  const rekonsiliasiFileInputRef = React.useRef(null);

  // LAPORAN FILTER STATES
  const [reportFilterType, setReportFilterType] = useState('ALL'); // 'ALL' | 'DAILY' | 'MONTHLY' | 'YEARLY'
  const [reportFilterDate, setReportFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportFilterMonth, setReportFilterMonth] = useState((new Date().getMonth() + 1).toString());
  const [reportFilterYear, setReportFilterYear] = useState(new Date().getFullYear().toString());

  // SYSTEM SETTINGS CONFIG
  const [systemConfig, setSystemConfig] = useCloudState('systemConfig', {
    defaultMonthlyFee: 5000,
    bankName: 'Bank Mandiri',
    bankAccountNo: '123-456-7890',
    bankAccountHolder: 'KAS PERUMAHAN BUMI ARSAKHA PERMAI',
    autoWaReminder: true,
    cashInHand: 0,
    bankBalance: 0
  });

  // NOTIFIKASI PENGINGAT (TEXT BERJALAN DI DASHBOARD)
  const [announcements, setAnnouncements] = useCloudState('announcements', [
    {
      id: 'ann-1',
      text: 'Selamat datang di Sistem Kas Digital Perumahan Bumi Arsakha Permai. Pembayaran iuran bulanan paling lambat tanggal 10 setiap bulannya.',
      updatedAt: '2026-10-01'
    }
  ]);

  // RIWAYAT INPUT SALDO REKENING BANK (REKONSILIASI)
  const [bankBalanceEntries, setBankBalanceEntries] = useCloudState('bankBalanceEntries', []);

  // MODAL STATES
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showEditHouseModal, setShowEditHouseModal] = useState(false);
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [showAddHouseModal, setShowAddHouseModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showEditCategoryModal, setShowEditCategoryModal] = useState(false);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [showAddOtherIncomeModal, setShowAddOtherIncomeModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(null);
  const [showEditTxModal, setShowEditTxModal] = useState(false);
  const [showResetTxModal, setShowResetTxModal] = useState(false);
  const [showEditBillModal, setShowEditBillModal] = useState(false);
  const [showEditExpenseModal, setShowEditExpenseModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showBankBalanceModal, setShowBankBalanceModal] = useState(false);

  // FORM STATES
  const [newUser, setNewUser] = useState({ username: '', name: '', role: 'WARGA', password: 'password123' });
  const [editingUser, setEditingUser] = useState(null);
  const [editingHouse, setEditingHouse] = useState(null);
  const [editingCategory, setEditingCategory] = useState({ index: -1, oldName: '', newName: '' });
  const [editingBill, setEditingBill] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const [paymentError, setPaymentError] = useState('');
  const [confirmDeleteBillId, setConfirmDeleteBillId] = useState(null);
  const [confirmDeleteExpenseId, setConfirmDeleteExpenseId] = useState(null);
  const [confirmDeleteAnnId, setConfirmDeleteAnnId] = useState(null);
  const [confirmDeleteBankId, setConfirmDeleteBankId] = useState(null);
  const [editingSettlement, setEditingSettlement] = useState(null);
  const [showEditSettlementModal, setShowEditSettlementModal] = useState(false);
  const [confirmDeleteSettlementId, setConfirmDeleteSettlementId] = useState(null);
  const [selectedTxKeys, setSelectedTxKeys] = useState([]);
  const [confirmDeleteSelectedTx, setConfirmDeleteSelectedTx] = useState(false);
  const [confirmResetAllTx, setConfirmResetAllTx] = useState(false);
  const [confirmClearAllNotif, setConfirmClearAllNotif] = useState(false);

  // FORM NOTIFIKASI PENGINGAT (TEXT BERJALAN)
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [announcementText, setAnnouncementText] = useState('');

  // FORM SALDO REKENING BANK
  const [editingBankEntry, setEditingBankEntry] = useState(null);
  const [bankEntryForm, setBankEntryForm] = useState({
    date: new Date().toISOString().split('T')[0],
    bankName: 'Bank Mandiri',
    accountNo: '123-456-7890',
    amount: '',
    notes: ''
  });

  const [newSettlement, setNewSettlement] = useState({
    date: new Date().toISOString().split('T')[0],
    collectorName: 'Erus',
    totalCollected: '',
    handedAmount: '',
    notes: ''
  });
  const [newHouse, setNewHouse] = useState({ block: 'Blok A', number: '', residentName: '', phone: '' });
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingTx, setEditingTx] = useState(null);

  // PEMASUKAN LAIN
  const [newOtherIncome, setNewOtherIncome] = useState({
    source: 'Sumbangan Donatur / Kas Lain',
    payerName: '',
    date: new Date().toISOString().split('T')[0],
    amount: '',
    description: ''
  });

  // FORM PEMBAYARAN IURAN
  const [selectedHouseForPayment, setSelectedHouseForPayment] = useState('');
  const [startMonth, setStartMonth] = useState(10);
  const [startYear, setStartYear] = useState(2026);
  const [paymentMonths, setPaymentMonths] = useState(1);
  const [superAdminCustomStatus, setSuperAdminCustomStatus] = useState('PAID');
  const [superAdminCustomDate, setSuperAdminCustomDate] = useState('');

  const [newExpense, setNewExpense] = useState({
    date: new Date().toISOString().split('T')[0],
    category: INITIAL_EXPENSE_CATEGORIES[0],
    amount: '',
    purpose: '',
    description: '',
    proofUrl: ''
  });
  const [openingBalance] = useState(0);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const formatIDR = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val || 0);

  const logActivity = (action, details) => {
    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }),
      user: currentUser ? currentUser.username : 'GUEST',
      action,
      details
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // NOTIFIKASI KEJADIAN (tersimpan di database, dibaca per pengguna)
  const pushNotification = ({ type, title, message, targetRoles, targetUserId, targetName, tab }) => {
    const notif = {
      id: `ntf-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      createdAt: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }),
      type,
      title,
      message,
      targetRoles: targetRoles || null,
      targetUserId: targetUserId || null,
      targetName: targetName || null,
      tab: tab || null,
      readBy: []
    };
    setNotifications((prev) => [notif, ...prev].slice(0, 200));
  };

  const markNotificationRead = (id) => {
    if (!currentUser) return;
    setNotifications((prev) => prev.map((n) => (n.id === id && !(n.readBy || []).includes(currentUser.id)) ? { ...n, readBy: [...(n.readBy || []), currentUser.id] } : n));
  };

  // UNDUH PDF KWITANSI & LAPORAN (dokumen asli A4, bukan window.print)
  const handleDownloadReceiptPdf = async () => {
    if (!selectedReceipt || pdfBusy) return;
    setPdfError('');
    setPdfBusy('kwitansi');
    try {
      const safeNo = String(selectedReceipt.bill.receiptNo || 'BBAP').replaceAll('/', '-');
      const blob = await buildReceiptPdfBlob(
        selectedReceipt,
        formatIDR,
        `Iuran Kas Bulanan Perumahan Bulan ${receiptPerihal(selectedReceipt.bill)}`,
      );
      downloadPdfBlob(blob, `Kwitansi-${safeNo}.pdf`);
    } catch (err) {
      console.error(err);
      setPdfError('Gagal membuat PDF kwitansi. Silakan coba lagi.');
    } finally {
      setPdfBusy('');
    }
  };

  const handleDownloadReportPdf = async () => {
    if (pdfBusy) return;
    setPdfError('');
    setPdfBusy('laporan');
    try {
      const label = reportFilterType === 'ALL' ? 'Semua-Periode'
        : reportFilterType === 'DAILY' ? reportFilterDate
        : reportFilterType === 'MONTHLY' ? `${MONTH_NAMES[Number(reportFilterMonth) - 1] || ''}-${reportFilterYear}`
        : reportFilterYear;
      const periodLabel = reportFilterType === 'ALL' ? 'Keseluruhan'
        : reportFilterType === 'DAILY' ? `Harian (${reportFilterDate})`
        : reportFilterType === 'MONTHLY' ? `Bulanan (${MONTH_NAMES[Number(reportFilterMonth) - 1] || ''} ${reportFilterYear})`
        : `Tahunan (${reportFilterYear})`;
      const blob = await buildReportPdfBlob({
        periodLabel,
        incomes: filteredIncomes,
        expenses: filteredExpenses,
        totalIncome: filteredTotalIncome,
        totalExpense: filteredTotalExpense,
        netBalance: filteredNetBalance,
        signatures: {
          ketua: users.find((u) => u.role === 'KETUA')?.name || 'Bapak Cece',
          sekretaris: users.find((u) => u.role === 'SEKRETARIS')?.name || 'Rahman',
          bendahara: users.find((u) => u.role === 'BENDAHARA')?.name || 'Yana',
        },
      }, formatIDR);
      downloadPdfBlob(blob, `Laporan-Keuangan-BBAP-${label}.pdf`);
    } catch (err) {
      console.error(err);
      setPdfError('Gagal membuat PDF laporan. Silakan coba lagi.');
    } finally {
      setPdfBusy('');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    let user = null;
    let serverUnreachable = false;
    try {
      const res = await api.login({ username: loginUsername.trim(), ["password"]: loginPassword });
      if (res.ok && res.user) {
        user = res.user;
        // Simpan token sesi dari server, lalu tarik data dengan sesi ini.
        setSessionToken(res.token ?? null);
        refreshCloudSync();
      }
    } catch (err) {
      // Login hanya diverifikasi server: password tidak disimpan di
      // browser, jadi tidak ada pemeriksaan cadangan lokal.
      serverUnreachable = true;
    }
    if (user) {
      setCurrentUser(user);
      logActivity('LOGIN', `User ${user.name} (${user.role}) berhasil masuk.`);
    } else if (serverUnreachable) {
      setLoginError('Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.');
    } else {
      setLoginError('Username atau Password yang Anda masukkan tidak cocok.');
    }
  };

  // CALCULATIONS
  const totalOfficialIncome = useMemo(() => incomes.reduce((acc, curr) => acc + curr.amount, 0), [incomes]);
  const totalRealizedExpense = useMemo(() => expenseRequests.filter((e) => e.status === 'REALIZED').reduce((acc, curr) => acc + curr.amount, 0), [expenseRequests]);
  const pendingExpenseAmount = useMemo(() => expenseRequests.filter((e) => e.status === 'PENDING').reduce((acc, curr) => acc + curr.amount, 0), [expenseRequests]);
  const finalOfficialCashBalance = useMemo(() => openingBalance + totalOfficialIncome - totalRealizedExpense, [openingBalance, totalOfficialIncome, totalRealizedExpense]);

  const allTransactions = useMemo(() => {
    const incs = incomes.map(i => ({
      id: i.refNo || i.id,
      rawId: i.id,
      date: i.date,
      category: i.category,
      description: i.description,
      fullText: `${i.category} - ${i.description}`,
      type: 'PEMASUKAN',
      amount: i.amount
    }));
    const exps = expenseRequests.filter(e => e.status === 'REALIZED').map(e => ({
      id: `EXP-${e.id.toUpperCase()}`,
      rawId: e.id,
      date: e.realizedDate || e.requestDate,
      category: e.category,
      description: e.purpose,
      fullText: `${e.purpose} (${e.applicantName})`,
      type: 'PENGELUARAN',
      amount: e.amount
    }));
    return [...incs, ...exps].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [incomes, expenseRequests]);

  // FILTERED REPORT DATA
  const filteredIncomes = useMemo(() => {
    return incomes.filter(inc => {
      const incDate = inc.date.split(' ')[0];
      const [y, m] = incDate.split('-');
      if (reportFilterType === 'DAILY') {
        return incDate === reportFilterDate;
      }
      if (reportFilterType === 'MONTHLY') {
        return y === reportFilterYear && parseInt(m, 10).toString() === reportFilterMonth;
      }
      if (reportFilterType === 'YEARLY') {
        return y === reportFilterYear;
      }
      return true;
    });
  }, [incomes, reportFilterType, reportFilterDate, reportFilterMonth, reportFilterYear]);

  const filteredExpenses = useMemo(() => {
    return expenseRequests.filter(exp => {
      if (exp.status !== 'REALIZED') return false;
      const expDate = (exp.realizedDate || exp.requestDate).split(' ')[0];
      const [y, m] = expDate.split('-');
      if (reportFilterType === 'DAILY') {
        return expDate === reportFilterDate;
      }
      if (reportFilterType === 'MONTHLY') {
        return y === reportFilterYear && parseInt(m, 10).toString() === reportFilterMonth;
      }
      if (reportFilterType === 'YEARLY') {
        return y === reportFilterYear;
      }
      return true;
    });
  }, [expenseRequests, reportFilterType, reportFilterDate, reportFilterMonth, reportFilterYear]);

  const filteredTotalIncome = useMemo(() => filteredIncomes.reduce((acc, curr) => acc + curr.amount, 0), [filteredIncomes]);
  const filteredTotalExpense = useMemo(() => filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0), [filteredExpenses]);
  const filteredNetBalance = useMemo(() => filteredTotalIncome - filteredTotalExpense, [filteredTotalIncome, filteredTotalExpense]);

  // DATA UNIT & TAGIHAN KHUSUS PENGGUNA WARGA YANG SEDANG LOGIN
  const currentWargaHouses = useMemo(() => {
    if (!currentUser || currentUser.role !== 'WARGA') return [];
    const nameLower = currentUser.name.trim().toLowerCase();
    const matched = houses.filter((h) => h.residentName.trim().toLowerCase() === nameLower);
    return matched.length > 0
      ? matched
      : houses.filter((h) => h.residentName.trim().toLowerCase().includes(nameLower));
  }, [currentUser, houses]);

  const currentWargaBills = useMemo(() => {
    if (currentWargaHouses.length === 0) return [];
    const houseIds = new Set(currentWargaHouses.map((h) => h.id));
    return bills
      .filter((b) => houseIds.has(b.houseId))
      .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
  }, [currentWargaHouses, bills]);

  // NOTIFIKASI KONDISI AKTIF (dihitung dari data live; hilang sendiri
  // begitu kondisinya teratasi — misalnya iuran sudah dibayar)
  const computedNotifications = useMemo(() => {
    if (!currentUser) return [];
    const list = [];
    const role = currentUser.role;
    const mName = MONTH_NAMES[new Date().getMonth()] ?? '';
    const yr = new Date().getFullYear();
    const mIdx = new Date().getMonth();
    const fee = Number(systemConfig.defaultMonthlyFee) || 5000;
    const isPaid = (h) => bills.some((b) => b.houseId === h.id && b.status === 'PAID' && b.periodMonth === mName && Number(b.periodYear) === yr);
    const unpaid = houses.filter((h) => !isPaid(h));
    const pendingFor = (r) => expenseRequests.filter((e) => {
      if (e.status !== 'PENDING') return false;
      const k = Boolean(e.approvals?.KETUA?.approved);
      const s = Boolean(e.approvals?.SEKRETARIS?.approved);
      const b = Boolean(e.approvals?.BENDAHARA?.approved);
      if (r === 'KETUA') return !k;
      if (r === 'SEKRETARIS') return k && !s;
      if (r === 'BENDAHARA') return k && s && !b;
      return false;
    });
    const roleLabel = (r) => r.charAt(0) + r.slice(1).toLowerCase();

    if (role === 'WARGA') {
      currentWargaHouses.forEach((h) => {
        if (!isPaid(h)) {
          list.push({
            id: `cmp-iuran-${h.id}-${yr}-${mIdx}`, type: 'IURAN', computed: true, tab: 'iuran_warga',
            title: 'Iuran Bulan Ini Belum Dibayar',
            message: `Iuran ${h.block} No. ${h.number} untuk bulan ${mName} ${yr} sebesar ${formatIDR(fee)} belum tercatat dibayar. Mohon segera hubungi petugas atau bendahara.`
          });
        }
      });
    }

    if (role === 'PETUGAS' && unpaid.length > 0) {
      list.push({
        id: `cmp-tagihan-${yr}-${mIdx}`, type: 'TAGIHAN', computed: true, tab: 'iuran',
        title: `Tagihan Iuran ${mName} ${yr} (Petugas)`,
        message: `${unpaid.length} unit belum membayar iuran bulan ini: ${unpaid.map((h) => `${h.block} No. ${h.number} (${h.residentName})`).join(', ')}. Mohon segera ditagih.`
      });
    }

    if (['KETUA', 'SEKRETARIS', 'BENDAHARA'].includes(role)) {
      pendingFor(role).forEach((e) => {
        list.push({
          id: `cmp-approval-${e.id}-${role}`, type: 'PENGELUARAN', computed: true, tab: 'pengeluaran',
          title: 'Pengeluaran Menunggu Persetujuan Anda',
          message: `Pengajuan "${e.purpose}" sebesar ${formatIDR(e.amount)} oleh ${e.applicantName} menunggu persetujuan Anda sebagai ${roleLabel(role)}.`
        });
      });
      if (unpaid.length > 0) {
        list.push({
          id: `cmp-belum-bayar-${yr}-${mIdx}`, type: 'TAGIHAN', computed: true, tab: 'iuran',
          title: 'Iuran Belum Dibayar',
          message: `${unpaid.length} dari ${houses.length} unit belum membayar iuran ${mName} ${yr}.`
        });
      }
    }

    if (role === 'SUPERADMIN') {
      ['KETUA', 'SEKRETARIS', 'BENDAHARA'].forEach((r) => {
        const items = pendingFor(r);
        if (items.length > 0) {
          list.push({
            id: `cmp-approval-sa-${r}`, type: 'PENGELUARAN', computed: true, tab: 'pengeluaran',
            title: `Menunggu Persetujuan ${roleLabel(r)}`,
            message: `${items.length} pengajuan pengeluaran menunggu persetujuan tahap ${roleLabel(r)}.`
          });
        }
      });
      if (unpaid.length > 0) {
        list.push({
          id: `cmp-belum-bayar-sa-${yr}-${mIdx}`, type: 'TAGIHAN', computed: true, tab: 'iuran',
          title: 'Iuran Belum Dibayar',
          message: `${unpaid.length} dari ${houses.length} unit belum membayar iuran ${mName} ${yr}.`
        });
      }
    }

    if (role === 'ADMIN' || role === 'SUPERADMIN') {
      const prevDate = new Date(yr, mIdx - 1, 1);
      const pm = prevDate.getMonth();
      const py = prevDate.getFullYear();
      const inPrev = (d) => {
        const parts = String(d || '').split(' ')[0].split('-').map(Number);
        return parts[0] === py && parts[1] === pm + 1;
      };
      const incPrev = incomes.filter((i) => inPrev(i.date)).reduce((a, c) => a + c.amount, 0);
      const expPrev = expenseRequests.filter((e) => e.status === 'REALIZED' && inPrev(e.realizedDate || e.requestDate)).reduce((a, c) => a + c.amount, 0);
      list.push({
        id: `cmp-laporan-${py}-${pm}`, type: 'LAPORAN', computed: true, tab: 'laporan',
        title: `Laporan Keuangan ${MONTH_NAMES[pm]} ${py}`,
        message: `Laporan bulanan ${MONTH_NAMES[pm]} ${py} telah tersedia untuk Admin: pemasukan ${formatIDR(incPrev)}, pengeluaran ${formatIDR(expPrev)}, saldo periode ${formatIDR(incPrev - expPrev)}. Silakan ditinjau di menu Laporan Keuangan.`
      });
    }

    return list;
  }, [currentUser, houses, bills, expenseRequests, incomes, currentWargaHouses, systemConfig.defaultMonthlyFee]);

  const storedNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter((n) => {
      if (currentUser.role === 'SUPERADMIN') return true;
      if (n.targetUserId) return n.targetUserId === currentUser.id;
      if (n.targetName) return n.targetName === currentUser.name;
      return Array.isArray(n.targetRoles) && n.targetRoles.includes(currentUser.role);
    });
  }, [notifications, currentUser]);

  const visibleComputed = computedNotifications.filter((n) => !dismissedComputed.includes(n.id));
  const unreadStoredCount = currentUser ? storedNotifications.filter((n) => !(n.readBy || []).includes(currentUser.id)).length : 0;
  const notifBadge = unreadStoredCount + visibleComputed.length;
  const allNotifications = [
    ...storedNotifications.map((n) => ({ ...n, unread: currentUser ? !(n.readBy || []).includes(currentUser.id) : false })),
    ...visibleComputed.map((n) => ({ ...n, unread: true }))
  ];

  const handleNotifClick = (n) => {
    if (n.tab) setActiveTab(n.tab);
    if (n.computed) {
      setDismissedComputed((prev) => (Array.isArray(prev) && !prev.includes(n.id)) ? [...prev, n.id] : prev);
    } else {
      markNotificationRead(n.id);
    }
    setShowNotifPanel(false);
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setNotifications((prev) => prev.map((n) => (n.readBy || []).includes(currentUser.id) ? n : { ...n, readBy: [...(n.readBy || []), currentUser.id] }));
    setDismissedComputed((prev) => [...(Array.isArray(prev) ? prev : []), ...visibleComputed.map((n) => n.id)]);
  };

  // HAPUS NOTIFIKASI SATU PER SATU / HAPUS SEMUA (Hanya Superadmin & Bendahara).
  // Notifikasi tersimpan dihapus permanen dari database; notifikasi hasil
  // hitungan live (pengingat kondisi aktif) disembunyikan dari panel.
  const canClearNotifications = Boolean(currentUser && ['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role));

  const handleClearNotification = (n) => {
    if (!canClearNotifications) return;
    if (n.computed) {
      setDismissedComputed((prev) => (Array.isArray(prev) && !prev.includes(n.id)) ? [...prev, n.id] : prev);
    } else {
      setNotifications((prev) => prev.filter((x) => x.id !== n.id));
      logActivity('NOTIFICATION_CLEARED', `Hapus notifikasi: "${n.title}"`);
    }
  };

  const handleClearAllNotifications = () => {
    if (!canClearNotifications) return;
    const visibleStoredIds = new Set(storedNotifications.map((n) => n.id));
    setNotifications((prev) => prev.filter((x) => !visibleStoredIds.has(x.id)));
    setDismissedComputed((prev) => [...(Array.isArray(prev) ? prev : []), ...visibleComputed.map((n) => n.id)]);
    logActivity('NOTIFICATIONS_CLEARED_ALL', `Hapus semua notifikasi yang tampil (${visibleStoredIds.size} notifikasi tersimpan, ${visibleComputed.length} pengingat aktif).`);
    setConfirmClearAllNotif(false);
  };

  // HANDLERS EDIT DAN RESET TRANSAKSI
  const handleEditTxOpen = (tx) => {
    setEditingTx({
      ...tx,
      amount: tx.amount.toString()
    });
    setShowEditTxModal(true);
  };

  const handleSaveTxEdit = (e) => {
    e.preventDefault();
    if (!editingTx || !editingTx.amount) return;

    const newAmount = parseFloat(editingTx.amount);

    if (editingTx.type === 'PEMASUKAN') {
      setIncomes(prev => prev.map(inc => {
        if (inc.id === editingTx.rawId || inc.refNo === editingTx.id) {
          return {
            ...inc,
            amount: newAmount,
            date: editingTx.date,
            description: editingTx.description
          };
        }
        return inc;
      }));

      setBills(prev => prev.map(b => {
        if (b.receiptNo === editingTx.id) {
          return { ...b, amount: newAmount };
        }
        return b;
      }));
    } else {
      setExpenseRequests(prev => prev.map(exp => {
        if (exp.id === editingTx.rawId || `EXP-${exp.id.toUpperCase()}` === editingTx.id) {
          return {
            ...exp,
            amount: newAmount,
            purpose: editingTx.description
          };
        }
        return exp;
      }));
    }

    logActivity('TRANSACTION_EDITED', `Edit transaksi ${editingTx.id} menjadi nominal ${formatIDR(newAmount)}`);
    setShowEditTxModal(false);
    setEditingTx(null);
  };

  const handleResetTransactions = () => {
    setIncomes([]);
    setBills([]);
    setExpenseRequests([]);
    setCashSettlements([]);
    setBankBalanceEntries([]);
    setSystemConfig(prev => ({ ...prev, cashInHand: 0, bankBalance: 0 }));
    logActivity('TRANSACTIONS_RESET', 'Semua aktivitas transaksi kas di-reset menjadi 0.');
    setSelectedTxKeys([]);
    setConfirmDeleteSelectedTx(false);
    setConfirmResetAllTx(false);
    setShowResetTxModal(false);
  };

  // PILIH & HAPUS TRANSAKSI MANUAL (dari modal Kelola & Reset Transaksi).
  // Saldo Kas Akhir Resmi dihitung langsung dari data pemasukan &
  // pengeluaran (finalOfficialCashBalance), jadi menghapus / mengedit
  // transaksi di sini otomatis menyelaraskan saldo kas yang tampil.
  const txSelectKey = (tx) => `${tx.type}|${tx.rawId}`;

  const toggleTxSelection = (tx) => {
    const key = txSelectKey(tx);
    setSelectedTxKeys((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  };

  const handleDeleteSelectedTransactions = () => {
    const selected = allTransactions.filter((tx) => selectedTxKeys.includes(txSelectKey(tx)));
    if (selected.length === 0) return;
    const incomeIds = new Set(selected.filter((t) => t.type === 'PEMASUKAN').map((t) => t.rawId));
    const receiptNos = new Set(selected.filter((t) => t.type === 'PEMASUKAN').map((t) => t.id));
    const expenseIds = new Set(selected.filter((t) => t.type === 'PENGELUARAN').map((t) => t.rawId));
    if (incomeIds.size > 0) {
      setIncomes((prev) => prev.filter((inc) => !incomeIds.has(inc.id)));
    }
    if (receiptNos.size > 0) {
      // Kwitansi iuran yang transaksinya dihapus ikut dibatalkan agar
      // status lunas warga selaras dengan saldo kas.
      setBills((prev) => prev.filter((b) => !(b.receiptNo && receiptNos.has(b.receiptNo))));
    }
    if (expenseIds.size > 0) {
      setExpenseRequests((prev) => prev.filter((e) => !expenseIds.has(e.id)));
    }
    const removedIncome = selected.filter((t) => t.type === 'PEMASUKAN').reduce((acc, t) => acc + t.amount, 0);
    const removedExpense = selected.filter((t) => t.type === 'PENGELUARAN').reduce((acc, t) => acc + t.amount, 0);
    const newBalance = finalOfficialCashBalance - removedIncome + removedExpense;
    logActivity('TRANSACTIONS_DELETED_SELECTED', `Hapus manual ${selected.length} transaksi pilihan (${selected.map((t) => t.id).join(', ')}). Saldo kas akhir resmi menjadi ${formatIDR(newBalance)}.`);
    setSelectedTxKeys([]);
    setConfirmDeleteSelectedTx(false);
  };

  // HANDLERS NOTIFIKASI PENGINGAT (TEXT BERJALAN)
  const handleOpenAddAnnouncement = () => {
    setEditingAnnouncement(null);
    setAnnouncementText('');
    setShowAnnouncementModal(true);
  };

  const handleOpenEditAnnouncement = (ann) => {
    setEditingAnnouncement(ann);
    setAnnouncementText(ann.text);
    setShowAnnouncementModal(true);
  };

  const handleSaveAnnouncement = (e) => {
    e.preventDefault();
    if (!announcementText.trim()) return;
    const todayStr = new Date().toISOString().split('T')[0];
    if (editingAnnouncement) {
      setAnnouncements((prev) =>
        prev.map((a) =>
          a.id === editingAnnouncement.id ? { ...a, text: announcementText.trim(), updatedAt: todayStr } : a
        )
      );
      logActivity('ANNOUNCEMENT_UPDATED', `Edit teks berjalan: "${announcementText.trim()}"`);
    } else {
      const newAnn = {
        id: `ann-${Date.now()}`,
        text: announcementText.trim(),
        updatedAt: todayStr
      };
      setAnnouncements((prev) => [newAnn, ...prev]);
      logActivity('ANNOUNCEMENT_ADDED', `Tambah teks berjalan: "${newAnn.text}"`);
    }
    setShowAnnouncementModal(false);
    setEditingAnnouncement(null);
    setAnnouncementText('');
  };

  const handleDeleteAnnouncement = (annId) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== annId));
    logActivity('ANNOUNCEMENT_DELETED', `Hapus teks berjalan ID: ${annId}`);
    setConfirmDeleteAnnId(null);
  };

  // HANDLERS SALDO REKENING BANK (REKONSILIASI KAS)
  const totalBankBalanceFromEntries = useMemo(() => {
    if (bankBalanceEntries.length === 0) return systemConfig.bankBalance || 0;
    return bankBalanceEntries.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  }, [bankBalanceEntries, systemConfig.bankBalance]);

  const handleOpenAddBankBalance = () => {
    setEditingBankEntry(null);
    setBankEntryForm({
      date: new Date().toISOString().split('T')[0],
      bankName: systemConfig.bankName || 'Bank Mandiri',
      accountNo: systemConfig.bankAccountNo || '123-456-7890',
      amount: '',
      notes: ''
    });
    setShowBankBalanceModal(true);
  };

  const handleOpenEditBankBalance = (entry) => {
    setEditingBankEntry(entry);
    setBankEntryForm({
      date: entry.date,
      bankName: entry.bankName,
      accountNo: entry.accountNo,
      amount: entry.amount.toString(),
      notes: entry.notes || ''
    });
    setShowBankBalanceModal(true);
  };

  const handleSaveBankBalance = (e) => {
    e.preventDefault();
    const numericAmt = parseFloat(bankEntryForm.amount);
    if (isNaN(numericAmt)) return;

    let nextEntries = [];
    if (editingBankEntry) {
      nextEntries = bankBalanceEntries.map((item) =>
        item.id === editingBankEntry.id
          ? {
              ...item,
              date: bankEntryForm.date,
              bankName: bankEntryForm.bankName.trim() || 'Bank Mandiri',
              accountNo: bankEntryForm.accountNo.trim() || '-',
              amount: numericAmt,
              notes: bankEntryForm.notes.trim() || '-'
            }
          : item
      );
      logActivity('BANK_BALANCE_UPDATED', `Edit saldo rekening bank (${bankEntryForm.bankName}) menjadi ${formatIDR(numericAmt)}`);
    } else {
      const newEntry = {
        id: `bank-${Date.now()}`,
        date: bankEntryForm.date,
        bankName: bankEntryForm.bankName.trim() || 'Bank Mandiri',
        accountNo: bankEntryForm.accountNo.trim() || '-',
        amount: numericAmt,
        notes: bankEntryForm.notes.trim() || '-',
        updatedBy: currentUser?.name || 'Bendahara'
      };
      nextEntries = [newEntry, ...bankBalanceEntries];
      logActivity('BANK_BALANCE_ADDED', `Input saldo rekening bank (${newEntry.bankName}): ${formatIDR(numericAmt)}`);
    }

    setBankBalanceEntries(nextEntries);
    const updatedTotal = nextEntries.reduce((acc, cur) => acc + (Number(cur.amount) || 0), 0);
    setSystemConfig((prev) => ({
      ...prev,
      bankName: bankEntryForm.bankName.trim() || prev.bankName,
      bankAccountNo: bankEntryForm.accountNo.trim() || prev.bankAccountNo,
      bankBalance: updatedTotal
    }));

    setShowBankBalanceModal(false);
    setEditingBankEntry(null);
  };

  const handleDeleteBankBalance = (entryId) => {
    const nextEntries = bankBalanceEntries.filter((item) => item.id !== entryId);
    setBankBalanceEntries(nextEntries);
    const updatedTotal = nextEntries.reduce((acc, cur) => acc + (Number(cur.amount) || 0), 0);
    setSystemConfig((prev) => ({ ...prev, bankBalance: updatedTotal }));
    logActivity('BANK_BALANCE_DELETED', `Hapus entri saldo rekening bank ID: ${entryId}`);
    setConfirmDeleteBankId(null);
  };

  // HANDLERS
  const handleAddHouse = (e) => {
    e.preventDefault();
    if (!newHouse.number || !newHouse.residentName) return;
    const houseObj = {
      id: `h-${Date.now()}`,
      block: newHouse.block,
      number: newHouse.number,
      residentName: newHouse.residentName,
      phone: newHouse.phone || '-',
      isMandatory: true,
      collector: 'Erus'
    };
    setHouses((prev) => [...prev, houseObj]);
    logActivity('HOUSE_ADDED', `Tambah unit ${houseObj.block} No. ${houseObj.number} (${houseObj.residentName})`);
    setShowAddHouseModal(false);
    setNewHouse({ block: 'Blok A', number: '', residentName: '', phone: '' });
  };

  const handleUpdateHouse = (e) => {
    e.preventDefault();
    if (!editingHouse) return;
    setHouses(prev => prev.map(h => h.id === editingHouse.id ? editingHouse : h));
    logActivity('HOUSE_UPDATED', `Memperbarui data unit ${editingHouse.block} No. ${editingHouse.number}`);
    setShowEditHouseModal(false);
    setEditingHouse(null);
  };

  const handleDeleteHouse = (houseId) => {
    const target = houses.find(h => h.id === houseId);
    setHouses(prev => prev.filter(h => h.id !== houseId));
    logActivity('HOUSE_DELETED', `Hapus unit rumah ${target?.block} No. ${target?.number}`);
  };

  // BACKUP & RESTORE DATA WARGA & UNIT RUMAH
  const handleDownloadHousesBackup = () => {
    try {
      const backupPayload = {
        app: 'Kas Digital Perumahan Bumi Arsakha Permai',
        type: 'BACKUP_DATA_WARGA_RUMAH',
        exportedAt: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }),
        exportedBy: currentUser?.name || 'System',
        totalUnits: houses.length,
        data: houses
      };
      const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStamp = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `backup-data-warga-bumi-arsakha-${dateStamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setBackupFeedback({
        type: 'success',
        message: `Backup berhasil diunduh (${houses.length} unit rumah).`
      });
      logActivity('HOUSE_BACKUP_EXPORTED', `Download backup data warga & unit rumah (${houses.length} unit).`);
    } catch (err) {
      setBackupFeedback({
        type: 'error',
        message: 'Gagal mengunduh file backup data warga.'
      });
    }
  };

  const handleImportHousesBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        const importedList = Array.isArray(parsed) ? parsed : parsed?.data;

        if (!Array.isArray(importedList)) {
          setBackupFeedback({
            type: 'error',
            message: 'Format file tidak valid. Pastikan memilih file backup JSON Data Warga yang benar.'
          });
          return;
        }

        const sanitizedHouses = importedList
          .filter((item) => item && item.block && item.number && item.residentName)
          .map((item, idx) => ({
            id: item.id || `h-imp-${Date.now()}-${idx}`,
            block: String(item.block),
            number: String(item.number),
            residentName: String(item.residentName),
            phone: item.phone ? String(item.phone) : '-',
            isMandatory: item.isMandatory !== undefined ? Boolean(item.isMandatory) : true,
            collector: item.collector ? String(item.collector) : 'Erus'
          }));

        if (sanitizedHouses.length === 0) {
          setBackupFeedback({
            type: 'error',
            message: 'File backup tidak memiliki data unit rumah yang valid.'
          });
          return;
        }

        let addedCount = 0;
        let updatedCount = 0;

        setHouses((prev) => {
          const merged = [...prev];
          sanitizedHouses.forEach((imp) => {
            const existingIdx = merged.findIndex(
              (h) =>
                h.id === imp.id ||
                (h.block.trim().toLowerCase() === imp.block.trim().toLowerCase() &&
                  h.number.trim().toLowerCase() === imp.number.trim().toLowerCase())
            );
            if (existingIdx > -1) {
              merged[existingIdx] = { ...merged[existingIdx], ...imp, id: merged[existingIdx].id };
              updatedCount++;
            } else {
              merged.push(imp);
              addedCount++;
            }
          });
          return merged;
        });

        setBackupFeedback({
          type: 'success',
          message: `Import otomatis berhasil: ${addedCount} unit baru ditambahkan, ${updatedCount} unit diperbarui.`
        });
        logActivity(
          'HOUSE_BACKUP_IMPORTED',
          `Import backup data warga: +${addedCount} baru, ${updatedCount} diperbarui.`
        );
      } catch (err) {
        setBackupFeedback({
          type: 'error',
          message: 'Gagal membaca file JSON. Pastikan file tidak rusak.'
        });
      } finally {
        if (houseFileInputRef.current) {
          houseFileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file);
  };

  // BACKUP & RESTORE DATA IURAN WARGA (KHUSUS SUPERADMIN & BENDAHARA)
  const handleDownloadIuranBackup = () => {
    try {
      const iuranIncomes = incomes.filter(
        (inc) => inc.category === 'Iuran Bulanan Warga' || bills.some((b) => b.receiptNo === inc.refNo)
      );
      const backupPayload = {
        app: 'Kas Digital Perumahan Bumi Arsakha Permai',
        type: 'BACKUP_DATA_IURAN_WARGA',
        exportedAt: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }),
        exportedBy: currentUser?.name || 'System',
        totalBills: bills.length,
        data: {
          bills,
          incomes: iuranIncomes
        }
      };
      const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStamp = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `backup-data-iuran-bumi-arsakha-${dateStamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setIuranBackupFeedback({
        type: 'success',
        message: `Backup iuran berhasil diunduh (${bills.length} catatan tagihan).`
      });
      logActivity('IURAN_BACKUP_EXPORTED', `Download backup data iuran warga (${bills.length} catatan).`);
    } catch (err) {
      setIuranBackupFeedback({
        type: 'error',
        message: 'Gagal mengunduh file backup data iuran.'
      });
    }
  };

  const handleImportIuranBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        const importedBills = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.data?.bills)
          ? parsed.data.bills
          : Array.isArray(parsed?.bills)
          ? parsed.bills
          : null;
        const importedIncomes = Array.isArray(parsed?.data?.incomes)
          ? parsed.data.incomes
          : Array.isArray(parsed?.incomes)
          ? parsed.incomes
          : [];

        if (!importedBills) {
          setIuranBackupFeedback({
            type: 'error',
            message: 'Format file tidak valid. Pastikan memilih file backup JSON Data Iuran yang benar.'
          });
          return;
        }

        const sanitizedBills = importedBills
          .filter((b) => b && b.houseId && b.periodMonth && b.periodYear)
          .map((b, idx) => ({
            id: b.id || `b-imp-${Date.now()}-${idx}`,
            houseId: String(b.houseId),
            periodMonth: String(b.periodMonth),
            periodYear: Number(b.periodYear),
            amount: Number(b.amount) || 5000,
            status: b.status || 'PAID',
            receiptNo: b.receiptNo || `IMP-${Date.now()}-${idx}`,
            paidAt: b.paidAt || new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }),
            collectorName: b.collectorName || 'Erus'
          }));

        if (sanitizedBills.length === 0) {
          setIuranBackupFeedback({
            type: 'error',
            message: 'File backup tidak memiliki data tagihan iuran yang valid.'
          });
          return;
        }

        let addedBills = 0;
        let updatedBills = 0;

        setBills((prev) => {
          const merged = [...prev];
          sanitizedBills.forEach((imp) => {
            const existingIdx = merged.findIndex(
              (b) =>
                b.id === imp.id ||
                (b.houseId === imp.houseId &&
                  b.periodMonth.toLowerCase() === imp.periodMonth.toLowerCase() &&
                  Number(b.periodYear) === Number(imp.periodYear))
            );
            if (existingIdx > -1) {
              merged[existingIdx] = { ...merged[existingIdx], ...imp, id: merged[existingIdx].id };
              updatedBills++;
            } else {
              merged.push(imp);
              addedBills++;
            }
          });
          return merged;
        });

        if (importedIncomes.length > 0) {
          setIncomes((prev) => {
            const mergedInc = [...prev];
            importedIncomes.forEach((impInc, idx) => {
              if (!impInc || !impInc.amount) return;
              const sanitizedInc = {
                id: impInc.id || `inc-imp-${Date.now()}-${idx}`,
                date: impInc.date || new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }),
                category: impInc.category || 'Iuran Bulanan Warga',
                amount: Number(impInc.amount),
                description: impInc.description || 'Restored Iuran Warga',
                refNo: impInc.refNo || '',
                verifier: impInc.verifier || 'Yana'
              };
              const idxFound = mergedInc.findIndex(
                (x) => x.id === sanitizedInc.id || (sanitizedInc.refNo && x.refNo === sanitizedInc.refNo)
              );
              if (idxFound > -1) {
                mergedInc[idxFound] = { ...mergedInc[idxFound], ...sanitizedInc, id: mergedInc[idxFound].id };
              } else {
                mergedInc.unshift(sanitizedInc);
              }
            });
            return mergedInc;
          });
        }

        setIuranBackupFeedback({
          type: 'success',
          message: `Restore otomatis berhasil: ${addedBills} tagihan baru ditambahkan, ${updatedBills} tagihan diperbarui.`
        });
        logActivity(
          'IURAN_BACKUP_IMPORTED',
          `Restore backup data iuran: +${addedBills} baru, ${updatedBills} diperbarui.`
        );
      } catch (err) {
        setIuranBackupFeedback({
          type: 'error',
          message: 'Gagal membaca file JSON backup iuran. Pastikan file tidak rusak.'
        });
      } finally {
        if (iuranFileInputRef.current) {
          iuranFileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file);
  };

  // BACKUP & IMPORT OTOMATIS DATA PENYETORAN PETUGAS & REKONSILIASI KAS
  // (KHUSUS SUPERADMIN & BENDAHARA) — mencakup riwayat setoran penagih,
  // rincian saldo rekening bank, dan posisi kas tunai di bendahara.
  const handleDownloadRekonsiliasiBackup = () => {
    try {
      const backupPayload = {
        app: 'Kas Digital Perumahan Bumi Arsakha Permai',
        type: 'BACKUP_DATA_REKONSILIASI_KAS',
        exportedAt: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }),
        exportedBy: currentUser?.name || 'System',
        totalSettlements: cashSettlements.length,
        totalBankEntries: bankBalanceEntries.length,
        data: {
          cashSettlements,
          bankBalanceEntries,
          systemConfig: {
            cashInHand: cashInHandDisplay,
            bankBalance: systemConfig.bankBalance || 0,
            bankName: systemConfig.bankName,
            bankAccountNo: systemConfig.bankAccountNo,
            bankAccountHolder: systemConfig.bankAccountHolder
          }
        }
      };
      const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStamp = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `backup-rekonsiliasi-kas-bumi-arsakha-${dateStamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setRekonsiliasiBackupFeedback({
        type: 'success',
        message: `Backup rekonsiliasi berhasil diunduh (${cashSettlements.length} setoran, ${bankBalanceEntries.length} saldo bank).`
      });
      logActivity('REKONSILIASI_BACKUP_EXPORTED', `Download backup data rekonsiliasi kas (${cashSettlements.length} setoran, ${bankBalanceEntries.length} saldo bank).`);
    } catch (err) {
      setRekonsiliasiBackupFeedback({
        type: 'error',
        message: 'Gagal mengunduh file backup data rekonsiliasi.'
      });
    }
  };

  const handleImportRekonsiliasiBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        const importedSettlements = Array.isArray(parsed?.data?.cashSettlements)
          ? parsed.data.cashSettlements
          : Array.isArray(parsed?.cashSettlements)
          ? parsed.cashSettlements
          : null;
        const importedBankEntries = Array.isArray(parsed?.data?.bankBalanceEntries)
          ? parsed.data.bankBalanceEntries
          : Array.isArray(parsed?.bankBalanceEntries)
          ? parsed.bankBalanceEntries
          : [];
        const importedConfig = parsed?.data?.systemConfig || parsed?.systemConfig || null;

        if (!importedSettlements) {
          setRekonsiliasiBackupFeedback({
            type: 'error',
            message: 'Format file tidak valid. Pastikan memilih file backup JSON Rekonsiliasi Kas yang benar.'
          });
          return;
        }

        const sanitizedSettlements = importedSettlements
          .filter((s) => s && s.date && s.collectorName)
          .map((s, idx) => {
            const collected = Number(s.totalCollected) || 0;
            const handed = Number(s.handedAmount) || 0;
            const diff = handed - collected;
            return {
              id: s.id || `set-imp-${Date.now()}-${idx}`,
              date: String(s.date),
              collectorName: String(s.collectorName),
              totalCollected: collected,
              handedAmount: handed,
              difference: diff,
              status: diff === 0 ? 'VERIFIED_MATCH' : 'MISMATCH',
              notes: s.notes ? String(s.notes) : '-'
            };
          });

        const sanitizedBankEntries = importedBankEntries
          .filter((b) => b && b.bankName && b.date && !isNaN(Number(b.amount)))
          .map((b, idx) => ({
            id: b.id || `bank-imp-${Date.now()}-${idx}`,
            date: String(b.date),
            bankName: String(b.bankName),
            accountNo: b.accountNo ? String(b.accountNo) : '-',
            amount: Number(b.amount),
            notes: b.notes ? String(b.notes) : '-',
            updatedBy: b.updatedBy ? String(b.updatedBy) : (currentUser?.name || 'Import')
          }));

        if (sanitizedSettlements.length === 0 && sanitizedBankEntries.length === 0) {
          setRekonsiliasiBackupFeedback({
            type: 'error',
            message: 'File backup tidak memiliki data setoran atau saldo bank yang valid.'
          });
          return;
        }

        let addedSettlements = 0;
        let updatedSettlements = 0;
        const mergedSettlements = [...cashSettlements];
        sanitizedSettlements.forEach((imp) => {
          const existingIdx = mergedSettlements.findIndex((s) => s.id === imp.id);
          if (existingIdx > -1) {
            mergedSettlements[existingIdx] = { ...mergedSettlements[existingIdx], ...imp, id: mergedSettlements[existingIdx].id };
            updatedSettlements++;
          } else {
            mergedSettlements.unshift(imp);
            addedSettlements++;
          }
        });
        if (sanitizedSettlements.length > 0) setCashSettlements(mergedSettlements);

        let addedBank = 0;
        let updatedBank = 0;
        const mergedBankEntries = [...bankBalanceEntries];
        sanitizedBankEntries.forEach((imp) => {
          const existingIdx = mergedBankEntries.findIndex((b) => b.id === imp.id);
          if (existingIdx > -1) {
            mergedBankEntries[existingIdx] = { ...mergedBankEntries[existingIdx], ...imp, id: mergedBankEntries[existingIdx].id };
            updatedBank++;
          } else {
            mergedBankEntries.unshift(imp);
            addedBank++;
          }
        });
        if (sanitizedBankEntries.length > 0) setBankBalanceEntries(mergedBankEntries);

        // Posisi kas diselaraskan otomatis: kas tunai = total fisik yang
        // diserahkan dari seluruh riwayat setoran hasil gabungan (atau
        // angka kas pada file backup bila lebih besar), dan saldo bank
        // mengikuti file backup bila belum ada rincian saldo bank.
        const mergedHandedTotal = mergedSettlements.reduce((acc, s) => acc + (Number(s.handedAmount) || 0), 0);
        const importedCash = importedConfig ? Number(importedConfig.cashInHand) || 0 : 0;
        setSystemConfig((prev) => ({
          ...prev,
          cashInHand: Math.max(mergedHandedTotal, importedCash),
          bankBalance:
            mergedBankEntries.length === 0 && importedConfig && !isNaN(Number(importedConfig.bankBalance))
              ? Number(importedConfig.bankBalance)
              : prev.bankBalance
        }));

        setRekonsiliasiBackupFeedback({
          type: 'success',
          message: `Import otomatis berhasil: ${addedSettlements} setoran baru ditambahkan, ${updatedSettlements} setoran diperbarui, ${addedBank} saldo bank baru, ${updatedBank} saldo bank diperbarui. Kas Tunai di Bendahara kini ${formatIDR(Math.max(mergedHandedTotal, importedCash))}.`
        });
        logActivity(
          'REKONSILIASI_BACKUP_IMPORTED',
          `Import backup data rekonsiliasi: +${addedSettlements} setoran baru, ${updatedSettlements} diperbarui, +${addedBank} saldo bank baru, ${updatedBank} diperbarui.`
        );
      } catch (err) {
        setRekonsiliasiBackupFeedback({
          type: 'error',
          message: 'Gagal membaca file JSON backup rekonsiliasi. Pastikan file tidak rusak.'
        });
      } finally {
        if (rekonsiliasiFileInputRef.current) {
          rekonsiliasiFileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file);
  };

  const handleUpdateUser = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setUsers(prev => prev.map(u => u.id === editingUser.id ? editingUser : u));
    logActivity('USER_UPDATED', `SuperAdmin memperbarui akun ${editingUser.name}`);
    setShowEditUserModal(false);
    setEditingUser(null);
  };

  const handleDeleteUser = (userId) => {
    if (userId === 'usr-00') return;
    setUsers(prev => prev.filter(u => u.id !== userId));
    logActivity('USER_DELETED', `Hapus user ID: ${userId}`);
  };

  const handleUpdateCategory = (e) => {
    e.preventDefault();
    if (!editingCategory.newName.trim()) return;
    setCategories(prev => prev.map((c, idx) => idx === editingCategory.index ? editingCategory.newName.trim() : c));
    logActivity('CATEGORY_UPDATED', `Ubah kategori ${editingCategory.oldName} -> ${editingCategory.newName}`);
    setShowEditCategoryModal(false);
  };

  const handleDeleteCategory = (index, catName) => {
    setCategories(prev => prev.filter((_, idx) => idx !== index));
    logActivity('CATEGORY_DELETED', `Hapus kategori: ${catName}`);
  };

  const handleLogout = () => {
    if (currentUser) {
      logActivity('LOGOUT', `User ${currentUser.name} telah keluar.`);
    }
    // Akhiri sesi di server (token dicabut) lalu bersihkan token lokal.
    const token = getSessionToken();
    if (token) {
      api.logout({ token }).catch(() => {});
    }
    setSessionToken(null);
    setCurrentUser(null);
    setLoginUsername('');
    setLoginPassword('');
  };

  const handleAddOtherIncome = (e) => {
    e.preventDefault();
    if (!newOtherIncome.amount || !newOtherIncome.payerName) return;

    const amt = parseFloat(newOtherIncome.amount);
    const receiptNum = `INC-${Date.now().toString().slice(-6)}`;

    const incObj = {
      id: `inc-${Date.now()}`,
      date: newOtherIncome.date,
      category: newOtherIncome.source,
      amount: amt,
      description: `[Pemasukan Lain] Dari: ${newOtherIncome.payerName} - Ket: ${newOtherIncome.description || '-'}`,
      refNo: receiptNum,
      verifier: currentUser.name
    };

    setIncomes(prev => [incObj, ...prev]);
    logActivity('OTHER_INCOME_ADDED', `Pemasukan Kas Lain sebesar ${formatIDR(amt)} dari ${newOtherIncome.payerName}`);
    setShowAddOtherIncomeModal(false);
    setNewOtherIncome({
      source: 'Sumbangan Donatur / Kas Lain',
      payerName: '',
      date: new Date().toISOString().split('T')[0],
      amount: '',
      description: ''
    });
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    setPaymentError('');
    if (!selectedHouseForPayment) return;
    const targetHouse = houses.find((h) => h.id === selectedHouseForPayment);
    if (!targetHouse) return;

    let monthIdx = startMonth - 1;
    let yearCurr = startYear;
    const proposedPeriods = [];

    for (let i = 0; i < paymentMonths; i++) {
      const mName = MONTH_NAMES[monthIdx];
      proposedPeriods.push({ month: mName, year: yearCurr });
      monthIdx++;
      if (monthIdx > 11) {
        monthIdx = 0;
        yearCurr++;
      }
    }

    const existingUnitBills = bills.filter(b => b.houseId === targetHouse.id && b.status === 'PAID');
    for (let p of proposedPeriods) {
      const found = existingUnitBills.some(b => b.periodMonth === p.month && b.periodYear === p.year);
      if (found) {
        setPaymentError(`Gagal: Iuran untuk bulan ${p.month} ${p.year} sudah pernah dicatat / dibayar sebelumnya untuk unit ini.`);
        return;
      }
    }

    const feePerMonth = Number(systemConfig.defaultMonthlyFee) || 5000;
    const totalAmount = paymentMonths * feePerMonth;
    const nowStr = superAdminCustomDate || new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' });
    const receiptNum = `000${bills.length + 1}/BBAP/${startYear}`;

    const updatedBills = [...bills];
    const periodMonthsText = [];

    monthIdx = startMonth - 1;
    yearCurr = startYear;

    for (let i = 0; i < paymentMonths; i++) {
      const mName = MONTH_NAMES[monthIdx];
      periodMonthsText.push(`${mName} ${yearCurr}`);

      updatedBills.push({
        id: `b-${Date.now()}-${i}`,
        houseId: targetHouse.id,
        periodMonth: mName,
        periodYear: yearCurr,
        amount: feePerMonth,
        status: currentUser.role === 'SUPERADMIN' ? superAdminCustomStatus : 'PAID',
        receiptNo: receiptNum,
        paidAt: nowStr,
        collectorName: currentUser?.name || 'Erus'
      });

      monthIdx++;
      if (monthIdx > 11) {
        monthIdx = 0;
        yearCurr++;
      }
    }
    setBills(updatedBills);

    const periodDesc = periodMonthsText.length > 1
      ? `${periodMonthsText[0]} s/d ${periodMonthsText[periodMonthsText.length - 1]}`
      : periodMonthsText[0];

    const newIncome = {
      id: `inc-${Date.now()}`,
      date: nowStr,
      category: 'Iuran Bulanan Warga',
      amount: totalAmount,
      description: `Pembayaran Iuran ${targetHouse.block} No. ${targetHouse.number} (${targetHouse.residentName}) - ${periodDesc}`,
      refNo: receiptNum,
      verifier: 'Yana'
    };
    setIncomes((prev) => [newIncome, ...prev]);
    logActivity('PAYMENT_RECORDED', `Catat iuran ${targetHouse.block} No. ${targetHouse.number} sebesar ${formatIDR(totalAmount)}`);

    setSelectedReceipt({
      bill: {
        receiptNo: receiptNum,
        amount: totalAmount,
        periodMonth: periodDesc,
        periodYear: startYear,
        paidAt: nowStr,
        collectorName: currentUser?.name || 'Erus'
      },
      house: targetHouse
    });

    const wargaUser = users.find((u) => u.role === 'WARGA' && u.name.trim().toLowerCase() === targetHouse.residentName.trim().toLowerCase());
    if (wargaUser) {
      pushNotification({
        type: 'IURAN',
        title: 'Pembayaran Iuran Tercatat Lunas',
        message: `Iuran ${targetHouse.block} No. ${targetHouse.number} periode ${periodDesc} sebesar ${formatIDR(totalAmount)} telah tercatat LUNAS. No. Kwitansi ${receiptNum}.`,
        targetUserId: wargaUser.id,
        tab: 'iuran_warga'
      });
    }

    setShowPaymentModal(false);
    setSelectedHouseForPayment('');
    setPaymentMonths(1);
    setSuperAdminCustomDate('');
  };

  // EDIT KWITANSI / BILL HANDLERS (Hanya Superadmin & Bendahara)
  const handleSaveBillEdit = (e) => {
    e.preventDefault();
    if (!editingBill) return;

    const newAmt = parseFloat(editingBill.amount) || 5000;

    setBills(prev => prev.map(b => {
      if (b.id === editingBill.id) {
        return {
          ...b,
          periodMonth: editingBill.periodMonth,
          periodYear: parseInt(editingBill.periodYear),
          amount: newAmt,
          status: editingBill.status
        };
      }
      return b;
    }));

    logActivity('BILL_EDITED', `Edit kwitansi tagihan ID ${editingBill.id}`);
    setShowEditBillModal(false);
    setEditingBill(null);
  };

  // HAPUS KWITANSI / BILL HANDLER (Hanya Superadmin & Bendahara)
  const handleDeleteBill = (billId) => {
    const targetBill = bills.find(b => b.id === billId);
    if (!targetBill) return;

    const remainingBills = bills.filter(b => b.id !== billId);
    setBills(remainingBills);

    if (targetBill.receiptNo) {
      const sameReceiptBills = remainingBills.filter(b => b.receiptNo === targetBill.receiptNo);
      if (sameReceiptBills.length === 0) {
        setIncomes(prev => prev.filter(inc => inc.refNo !== targetBill.receiptNo));
      } else {
        const updatedTotal = sameReceiptBills.reduce((acc, b) => acc + b.amount, 0);
        setIncomes(prev => prev.map(inc => inc.refNo === targetBill.receiptNo ? { ...inc, amount: updatedTotal } : inc));
      }
    }

    logActivity('BILL_DELETED', `Hapus data tagihan iuran ${targetBill.periodMonth} ${targetBill.periodYear} (${targetBill.receiptNo})`);
    setConfirmDeleteBillId(null);
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setCategories((prev) => [...prev, newCategoryName.trim()]);
    logActivity('CATEGORY_ADDED', `Tambah kategori: ${newCategoryName}`);
    setShowAddCategoryModal(false);
    setNewCategoryName('');
  };

  const handleAddExpenseRequest = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(newExpense.amount);
    if (!numericAmount || numericAmount <= 0 || !newExpense.purpose.trim()) return;
    const selectedCategory = newExpense.category || categories[0] || 'Administrasi & ATK';
    const reqObj = {
      id: `exp-${Date.now()}`,
      requestDate: newExpense.date || new Date().toISOString().split('T')[0],
      applicantName: `${currentUser.name} (${currentUser.role})`,
      category: selectedCategory,
      amount: numericAmount,
      purpose: newExpense.purpose.trim(),
      description: newExpense.description?.trim() || '-',
      proofUrl: newExpense.proofUrl || '',
      status: 'PENDING',
      realizedDate: null,
      realizedProofUrl: null,
      approvals: { KETUA: null, SEKRETARIS: null, BENDAHARA: null }
    };
    setExpenseRequests((prev) => [reqObj, ...prev]);
    pushNotification({
      type: 'PENGELUARAN',
      title: 'Pengajuan Pengeluaran Baru',
      message: `${currentUser.name} mengajukan pengeluaran "${reqObj.purpose}" sebesar ${formatIDR(reqObj.amount)} (${reqObj.category}). Menunggu persetujuan Ketua.`,
      targetRoles: ['KETUA'],
      tab: 'pengeluaran'
    });
    logActivity('EXPENSE_SUBMITTED', `Pengajuan pengeluaran tertanggal ${reqObj.requestDate}: ${reqObj.purpose}`);
    setShowAddExpenseModal(false);
    setNewExpense({
      date: new Date().toISOString().split('T')[0],
      category: categories[0] || INITIAL_EXPENSE_CATEGORIES[0],
      amount: '',
      purpose: '',
      description: '',
      proofUrl: ''
    });
  };

  // EDIT PENGELUARAN KAS (Hanya Bendahara & SuperAdmin)
  const handleSaveExpenseEdit = (e) => {
    e.preventDefault();
    if (!editingExpense || !editingExpense.amount || !editingExpense.purpose) return;

    const updatedAmt = parseFloat(editingExpense.amount);
    setExpenseRequests(prev => prev.map(exp => {
      if (exp.id === editingExpense.id) {
        return {
          ...exp,
          requestDate: editingExpense.requestDate,
          category: editingExpense.category,
          amount: updatedAmt,
          purpose: editingExpense.purpose,
          description: editingExpense.description || '-'
        };
      }
      return exp;
    }));

    logActivity('EXPENSE_EDITED', `Edit pengajuan pengeluaran ID ${editingExpense.id} (${editingExpense.purpose})`);
    setShowEditExpenseModal(false);
    setEditingExpense(null);
  };

  // HAPUS PENGELUARAN KAS (Hanya Bendahara & SuperAdmin)
  const handleDeleteExpense = (expId) => {
    const targetExp = expenseRequests.find(e => e.id === expId);
    setExpenseRequests(prev => prev.filter(e => e.id !== expId));
    logActivity('EXPENSE_DELETED', `Hapus pengeluaran ID ${expId} (${targetExp?.purpose || '-'})`);
    setConfirmDeleteExpenseId(null);
  };

  // APPROVAL BERJENJANG 3 PENGURUS INTI: KETUA -> SEKRETARIS -> BENDAHARA
  const handleApproveExpenseRole = (expId, targetRole) => {
    const approvalDateStr = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' });
    setExpenseRequests(prev => prev.map(e => {
      if (e.id === expId) {
        const currentApprovals = {
          KETUA: e.approvals?.KETUA || null,
          SEKRETARIS: e.approvals?.SEKRETARIS || null,
          BENDAHARA: e.approvals?.BENDAHARA || null
        };

        const updatedApprovals = {
          ...currentApprovals,
          [targetRole]: {
            approved: true,
            by: currentUser.name,
            at: approvalDateStr
          }
        };

        const allThreeApproved = Boolean(
          updatedApprovals.KETUA?.approved &&
          updatedApprovals.SEKRETARIS?.approved &&
          updatedApprovals.BENDAHARA?.approved
        );

        return {
          ...e,
          approvals: updatedApprovals,
          status: allThreeApproved ? 'REALIZED' : 'PENDING',
          realizedDate: allThreeApproved ? approvalDateStr : null
        };
      }
      return e;
    }));
    logActivity('EXPENSE_ROLE_APPROVED', `Persetujuan ${targetRole} oleh ${currentUser.name} untuk pengeluaran ID: ${expId}`);
    const targetExp = expenseRequests.find((e) => e.id === expId);
    if (targetExp) {
      if (targetRole === 'KETUA') {
        pushNotification({
          type: 'PENGELUARAN',
          title: 'Pengeluaran Menunggu Persetujuan Sekretaris',
          message: `Pengajuan "${targetExp.purpose}" sebesar ${formatIDR(targetExp.amount)} telah disetujui Ketua dan menunggu persetujuan Sekretaris.`,
          targetRoles: ['SEKRETARIS'],
          tab: 'pengeluaran'
        });
      } else if (targetRole === 'SEKRETARIS') {
        pushNotification({
          type: 'PENGELUARAN',
          title: 'Pengeluaran Menunggu Persetujuan Bendahara',
          message: `Pengajuan "${targetExp.purpose}" sebesar ${formatIDR(targetExp.amount)} telah disetujui Ketua & Sekretaris dan menunggu persetujuan akhir Bendahara.`,
          targetRoles: ['BENDAHARA'],
          tab: 'pengeluaran'
        });
      } else if (targetRole === 'BENDAHARA') {
        pushNotification({
          type: 'PENGELUARAN',
          title: 'Pengeluaran Disetujui & Terealisasi',
          message: `Pengajuan "${targetExp.purpose}" sebesar ${formatIDR(targetExp.amount)} telah disetujui 3 pengurus inti dan terealisasi sebagai pengeluaran kas.`,
          targetName: String(targetExp.applicantName || '').split(' (')[0],
          tab: 'pengeluaran'
        });
      }
    }
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUser.username || !newUser.name) return;
    const userObj = {
      id: `usr-${Date.now()}`,
      username: newUser.username.toLowerCase(),
      password: newUser.password || 'password123',
      name: newUser.name,
      role: newUser.role
    };
    setUsers((prev) => [...prev, userObj]);
    logActivity('USER_ADDED', `Tambah pengguna: ${userObj.name}`);
    setShowAddUserModal(false);
    setNewUser({ username: '', name: '', role: 'WARGA', password: 'password123' });
  };

  // KAS TUNAI DI BENDAHARA: total uang fisik yang diserahkan petugas lewat
  // seluruh riwayat setoran. Angka tampilan memakai nilai terbesar antara
  // counter tersimpan dan total riwayat setoran, agar posisi kas tetap
  // terisi selama riwayat setoran ada (counter lama bisa ter-nol-kan oleh
  // sinkronisasi basi — lihat perbaikan cloudSync).
  const totalSettledToTreasurer = useMemo(
    () => cashSettlements.reduce((acc, s) => acc + (Number(s.handedAmount) || 0), 0),
    [cashSettlements]
  );
  const cashInHandDisplay = Math.max(Number(systemConfig.cashInHand) || 0, totalSettledToTreasurer);

  const handleRecordSettlement = (e) => {
    e.preventDefault();
    const collected = parseFloat(newSettlement.totalCollected) || 0;
    const handed = parseFloat(newSettlement.handedAmount) || 0;
    const diff = handed - collected;

    const setObj = {
      id: `set-${Date.now()}`,
      date: newSettlement.date,
      collectorName: newSettlement.collectorName,
      totalCollected: collected,
      handedAmount: handed,
      difference: diff,
      status: diff === 0 ? 'VERIFIED_MATCH' : 'MISMATCH',
      notes: newSettlement.notes || '-'
    };
    const nextSettlements = [setObj, ...cashSettlements];
    setCashSettlements(nextSettlements);
    pushNotification({
      type: 'SETORAN',
      title: 'Setoran Kas dari Petugas',
      message: `${setObj.collectorName} menyetor kas sebesar ${formatIDR(handed)} tertanggal ${setObj.date} (total tertagih ${formatIDR(collected)}, status: ${diff === 0 ? 'Sesuai' : 'Ada Selisih'}). Mohon diverifikasi pada menu Setoran & Rekonsiliasi Kas.`,
      targetRoles: ['BENDAHARA'],
      tab: 'rekonsiliasi'
    });
    // Counter kas dihitung ulang dari seluruh riwayat setoran (bukan
    // ditambah dari counter lama) supaya selalu konsisten dengan riwayat.
    setSystemConfig((prev) => ({
      ...prev,
      cashInHand: nextSettlements.reduce((acc, s) => acc + (Number(s.handedAmount) || 0), 0)
    }));
    logActivity('SETTLEMENT_RECORDED', `Setoran kas dari ${setObj.collectorName} tertanggal ${setObj.date}`);
    setShowSettlementModal(false);
    setNewSettlement({
      date: new Date().toISOString().split('T')[0],
      collectorName: 'Erus',
      totalCollected: '',
      handedAmount: '',
      notes: ''
    });
  };

  // EDIT & HAPUS RIWAYAT SETORAN PENAGIH (Hanya Superadmin & Bendahara).
  // Setiap perubahan menghitung ulang Kas Tunai di Bendahara dari seluruh
  // riwayat setoran yang tersisa, sama seperti saat setoran pertama dicatat,
  // supaya posisi kas selalu selaras dengan riwayat.
  const sumHandedAmounts = (settlements) =>
    settlements.reduce((acc, s) => acc + (Number(s.handedAmount) || 0), 0);

  const handleOpenEditSettlement = (s) => {
    setEditingSettlement({
      ...s,
      totalCollected: String(s.totalCollected ?? ''),
      handedAmount: String(s.handedAmount ?? '')
    });
    setShowEditSettlementModal(true);
  };

  const handleSaveSettlementEdit = (e) => {
    e.preventDefault();
    if (!editingSettlement) return;
    const collected = parseFloat(editingSettlement.totalCollected) || 0;
    const handed = parseFloat(editingSettlement.handedAmount) || 0;
    const diff = handed - collected;
    const nextSettlements = cashSettlements.map((s) =>
      s.id === editingSettlement.id
        ? {
            ...s,
            date: editingSettlement.date,
            collectorName: editingSettlement.collectorName,
            totalCollected: collected,
            handedAmount: handed,
            difference: diff,
            status: diff === 0 ? 'VERIFIED_MATCH' : 'MISMATCH',
            notes: editingSettlement.notes || '-'
          }
        : s
    );
    setCashSettlements(nextSettlements);
    setSystemConfig((prev) => ({ ...prev, cashInHand: sumHandedAmounts(nextSettlements) }));
    logActivity('SETTLEMENT_EDITED', `Edit setoran kas dari ${editingSettlement.collectorName} tertanggal ${editingSettlement.date} (fisik diserahkan ${formatIDR(handed)}, total terkumpul ${formatIDR(collected)})`);
    setShowEditSettlementModal(false);
    setEditingSettlement(null);
  };

  const handleDeleteSettlement = (settlementId) => {
    const target = cashSettlements.find((s) => s.id === settlementId);
    const nextSettlements = cashSettlements.filter((s) => s.id !== settlementId);
    setCashSettlements(nextSettlements);
    setSystemConfig((prev) => ({ ...prev, cashInHand: sumHandedAmounts(nextSettlements) }));
    logActivity('SETTLEMENT_DELETED', `Hapus setoran kas dari ${target?.collectorName || '-'} tertanggal ${target?.date || '-'} (fisik diserahkan ${formatIDR(target?.handedAmount || 0)})`);
    setConfirmDeleteSettlementId(null);
  };

  // LOGIN SCREEN
  if (!currentUser) {
    return (
      <div className={`kas-app relative min-h-screen bg-[#EEF3EE] flex items-center justify-center p-4 font-sans antialiased text-neutral-900 ${theme === 'dark' ? 'dark' : ''}`}>
        <button
          type="button"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? 'Aktifkan tema cerah' : 'Aktifkan tema gelap'}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-500 shadow-md transition-colors hover:text-green-900"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
        <div className="bg-white rounded-[2rem] shadow-xl max-w-md w-full p-8 space-y-6">
          <div className="text-center space-y-3">
            <LogoBumiArsakha className="h-16 mx-auto" showSubtext={true} isDarkBg={false} />
            <h1 className="text-xl font-extrabold text-neutral-900 pt-2">Sistem Laporan Kas Digital</h1>
            <p className="text-xs text-neutral-500">Masuk dengan akun terdaftar untuk mengakses aplikasi</p>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-2xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Nama Pengguna (Username)</label>
              <input
                {...FIELDS.login.username}
                type="text"
                required
                placeholder="pengguna"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                className="w-full text-sm px-5 py-3 rounded-full border border-neutral-200 bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-green-800 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Kata Sandi (Password)</label>
              <input
                {...FIELDS.login.password}
                type="password"
                required
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full text-sm px-5 py-3 rounded-full border border-neutral-200 bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-green-800 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-3.5 rounded-full shadow-lg transition-all text-sm flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> Masuk ke Aplikasi
            </button>
          </form>

          <div className="border-t border-neutral-100 pt-4 text-center">
            <p className="text-xs text-neutral-500 font-medium">Bila ada kendala akses aplikasi bisa hubungi Admin</p>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard Kas', icon: Home, show: true },
    { id: 'iuran_warga', label: 'Rincian Iuran Saya', icon: DollarSign, show: currentUser.role === 'WARGA' },
    { id: 'warga', label: 'Data Warga & Rumah', icon: Users, show: true },
    { id: 'iuran', label: 'Penarikan Iuran', icon: DollarSign, show: ['SUPERADMIN', 'PETUGAS', 'BENDAHARA', 'KETUA', 'SEKRETARIS', 'ADMIN'].includes(currentUser.role) },
    { id: 'rekonsiliasi', label: 'Setoran & Rekonsiliasi Kas', icon: RefreshCw, show: ['SUPERADMIN', 'BENDAHARA', 'PETUGAS', 'KETUA', 'SEKRETARIS', 'ADMIN'].includes(currentUser.role) },
    { id: 'pengeluaran', label: 'Pengeluaran Kas', icon: FileText, show: ['SUPERADMIN', 'BENDAHARA', 'KETUA', 'SEKRETARIS'].includes(currentUser.role) },
    { id: 'laporan', label: 'Laporan Keuangan', icon: Printer, show: true },
    { id: 'master', label: 'Kontrol Master & Pengaturan', icon: Key, show: ['SUPERADMIN', 'ADMIN'].includes(currentUser.role) },
    { id: 'audit', label: 'Audit Log System', icon: Shield, show: currentUser.role === 'SUPERADMIN' }
  ];

  const heroMonthName = MONTH_NAMES[now.getMonth()] ?? '';
  const heroYear = now.getFullYear();
  const paidThisMonthCount = houses.filter((h) => bills.some((b) => b.houseId === h.id && b.status === 'PAID' && b.periodMonth === heroMonthName && Number(b.periodYear) === heroYear)).length;
  const paidPct = houses.length > 0 ? Math.round((paidThisMonthCount / houses.length) * 100) : 0;
  const ringCircumference = 2 * Math.PI * 52;
  const hourNow = now.getHours();
  const greeting = hourNow < 11 ? 'Selamat pagi' : hourNow < 15 ? 'Selamat siang' : hourNow < 19 ? 'Selamat sore' : 'Selamat malam';
  const nameParts = currentUser.name.trim().split(/\s+/);
  const firstName = (['Bapak', 'Ibu'].includes(nameParts[0]) && nameParts[1]) ? nameParts[1] : (nameParts[0] ?? '');
  const clockTime = `${String(hourNow).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const clockDate = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', weekday: 'short' });
  const userInitials = nameParts.map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className={`kas-app min-h-screen bg-[#EEF3EE] font-sans text-neutral-900 antialiased ${theme === 'dark' ? 'dark' : ''}`}>
      {/* STYLE PRINT KHUSUS KWITANSI & LAPORAN KEUANGAN */}
      <style>{`
        @media print {
          @page {
            size: auto;
            margin: 12mm;
          }
          body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-hide-when-receipt-open {
            display: none !important;
          }
          .print-receipt-modal-wrapper {
            position: static !important;
            inset: auto !important;
            background: transparent !important;
            backdrop-filter: none !important;
            padding: 0 !important;
            display: block !important;
          }
          .print-receipt-modal-box {
            box-shadow: none !important;
            border: none !important;
            max-width: 100% !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 auto !important;
          }
          .print-report-container {
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            width: 100% !important;
          }
        }
        @keyframes marqueeScroll {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        .animate-marquee-text {
          display: inline-block;
          white-space: nowrap;
          animation: marqueeScroll 24s linear infinite;
        }
        .animate-marquee-text:hover {
          animation-play-state: paused;
        }
      `}</style>


      <div className={`mx-auto flex w-full max-w-[1500px] items-start gap-5 p-3 sm:p-5 ${selectedReceipt ? 'print-hide-when-receipt-open' : ''}`}>
        {sidebarOpen && (
          <button type="button" aria-label="Tutup menu navigasi" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-black/30 lg:hidden" />
        )}

        <aside className={`fixed bottom-3 left-3 top-3 z-40 flex w-[280px] flex-col rounded-[2rem] bg-white p-5 shadow-xl transition-transform duration-200 ease-in-out lg:sticky lg:top-5 lg:h-[calc(100vh-2.5rem)] lg:translate-x-0 lg:shadow-sm ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} no-print`}>
          <div className="flex items-start justify-between gap-2 px-1">
            <LogoBumiArsakha className="h-10" showSubtext={false} isDarkBg={false} />
            <button onClick={() => setSidebarOpen(false)} aria-label="Tutup menu navigasi" className="p-1.5 text-neutral-400 hover:text-neutral-700 lg:hidden">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-6 space-y-1.5 overflow-y-auto">
            {navItems.filter(item => item.show).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                  className={`flex w-full items-center gap-3 rounded-full px-4 py-3 text-[13px] font-semibold transition-all ${
                    active ? 'bg-green-900 text-white shadow-md' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="text-left leading-tight">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-2 pt-5">
            <div className="rounded-3xl bg-neutral-100 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-900 text-xs font-extrabold text-white">{userInitials}</span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-neutral-900">{currentUser.name}</p>
                  <span className="mt-0.5 inline-block rounded-full bg-[#86EFAC] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-neutral-900">{currentUser.role}</span>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500">
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" /> Kas Digital Perumahan
              </p>
            </div>
            <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-[13px] font-semibold text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900">
              <LogOut className="h-4 w-4" /> Log Out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className={`no-print ${selectedReceipt ? 'print-hide-when-receipt-open' : ''}`}>
            <div className="mb-4 flex items-center gap-3 lg:hidden">
              <button onClick={() => setSidebarOpen(true)} aria-label="Buka menu navigasi" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-900 text-white shadow-md">
                <Menu className="w-5 h-5" />
              </button>
              <LogoBumiArsakha className="h-9" showSubtext={false} isDarkBg={false} />
            </div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-neutral-900 sm:text-4xl">{greeting}, {firstName}</h1>
                <p className="mt-1 text-[13px] text-neutral-500">Berikut ringkasan kas Perumahan Bumi Arsakha Permai hari ini</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-3 rounded-full bg-white py-1.5 pl-1.5 pr-4 shadow-sm">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                    <Clock className="h-4 w-4" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[13px] font-extrabold text-neutral-900">{clockTime}</span>
                    <span className="block text-[11px] font-medium text-neutral-500">{clockDate}</span>
                  </span>
                </div>
                <SyncStatusBadge />
                <div className="flex items-center gap-1 rounded-full bg-white p-1 shadow-sm" role="group" aria-label="Pilihan tema tampilan">
                  <button type="button" onClick={() => setTheme('light')} aria-label="Tema cerah" aria-pressed={theme === 'light'} className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${theme === 'light' ? 'bg-green-900 text-white' : 'text-neutral-400 hover:text-neutral-700'}`}>
                    <Sun className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setTheme('dark')} aria-label="Tema gelap" aria-pressed={theme === 'dark'} className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${theme === 'dark' ? 'bg-green-900 text-white' : 'text-neutral-400 hover:text-neutral-700'}`}>
                    <Moon className="h-4 w-4" />
                  </button>
                </div>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowNotifPanel((v) => !v)}
                    aria-label={notifBadge > 0 ? `Notifikasi, ${notifBadge} belum dibaca` : 'Notifikasi'}
                    aria-expanded={showNotifPanel}
                    className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-neutral-500 shadow-sm transition-colors hover:text-green-900"
                  >
                    <Bell className="h-5 w-5" />
                    {notifBadge > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[10px] font-extrabold text-white ring-2 ring-[#EEF3EE]">
                        {notifBadge > 99 ? '99+' : notifBadge}
                      </span>
                    )}
                  </button>
                  {showNotifPanel && (
                    <>
                      <button type="button" aria-label="Tutup panel notifikasi" onClick={() => setShowNotifPanel(false)} className="fixed inset-0 z-40 cursor-default" />
                      <div className="fixed inset-x-3 top-60 z-50 overflow-hidden rounded-3xl border border-neutral-100 bg-white shadow-2xl sm:top-28 lg:absolute lg:inset-x-auto lg:right-0 lg:top-full lg:mt-2 lg:w-[380px]">
                        <div className="flex items-center justify-between gap-2 border-b border-neutral-100 px-4 py-3">
                          <span className="text-sm font-extrabold text-neutral-900">Notifikasi</span>
                          {allNotifications.length > 0 && (
                            <span className="flex items-center gap-3">
                              <button type="button" onClick={markAllNotificationsRead} className="text-[11px] font-bold text-green-800 hover:underline">
                                Tandai semua dibaca
                              </button>
                              {canClearNotifications && (
                                confirmClearAllNotif ? (
                                  <span className="inline-flex items-center gap-1">
                                    <button type="button" onClick={handleClearAllNotifications} className="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
                                      Hapus Semua!
                                    </button>
                                    <button type="button" onClick={() => setConfirmClearAllNotif(false)} className="rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-bold text-neutral-700">
                                      Batal
                                    </button>
                                  </span>
                                ) : (
                                  <button type="button" onClick={() => setConfirmClearAllNotif(true)} className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 hover:underline">
                                    <Trash2 className="h-3 w-3" /> Hapus Semua
                                  </button>
                                )
                              )}
                            </span>
                          )}
                        </div>
                        <div className="max-h-[60vh] overflow-y-auto">
                          {allNotifications.length === 0 ? (
                            <p className="px-4 py-8 text-center text-xs text-neutral-400">Tidak ada notifikasi untuk Anda saat ini.</p>
                          ) : (
                            allNotifications.map((n) => {
                              const meta = n.type === 'IURAN'
                                ? { Icon: DollarSign, cls: 'bg-green-100 text-green-800' }
                                : n.type === 'TAGIHAN'
                                  ? { Icon: AlertCircle, cls: 'bg-amber-100 text-amber-700' }
                                  : n.type === 'PENGELUARAN'
                                    ? { Icon: FileText, cls: 'bg-rose-100 text-rose-700' }
                                    : n.type === 'LAPORAN'
                                      ? { Icon: Printer, cls: 'bg-emerald-100 text-emerald-700' }
                                      : { Icon: RefreshCw, cls: 'bg-green-100 text-green-800' };
                              const NIcon = meta.Icon;
                              return (
                                <div
                                  key={n.id}
                                  role="button"
                                  tabIndex={0}
                                  onClick={() => handleNotifClick(n)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      handleNotifClick(n);
                                    }
                                  }}
                                  className={`flex w-full cursor-pointer items-start gap-3 border-b border-neutral-100 px-4 py-3 text-left transition-colors hover:bg-neutral-50 ${n.unread ? 'bg-green-50/70' : ''}`}
                                >
                                  <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${meta.cls}`}>
                                    <NIcon className="h-4 w-4" />
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-neutral-900">{n.title}</span>
                                      {n.unread && <span className="h-2 w-2 shrink-0 rounded-full bg-[#F59E0B]" />}
                                    </span>
                                    <span className="mt-0.5 block text-[11px] leading-relaxed text-neutral-500">{n.message}</span>
                                    {n.createdAt && <span className="mt-1 block text-[10px] font-medium text-neutral-400">{n.createdAt}</span>}
                                  </span>
                                  {canClearNotifications && (
                                    <button
                                      type="button"
                                      aria-label={`Hapus notifikasi: ${n.title}`}
                                      title="Hapus notifikasi ini"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleClearNotification(n);
                                      }}
                                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-rose-50 hover:text-rose-700"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-2 shadow-sm">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-900 text-[11px] font-extrabold text-white">{userInitials}</span>
                  <span className="hidden leading-tight md:block">
                    <span className="block max-w-[140px] truncate text-[13px] font-bold text-neutral-900">{currentUser.name}</span>
                    <span className="block text-[11px] font-semibold text-neutral-500">{currentUser.role}</span>
                  </span>
                  <button onClick={handleLogout} title="Keluar" aria-label="Keluar dari aplikasi" className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900">
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </header>

          <main className="mt-6 space-y-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* HERO RINGKASAN IURAN + PENGINGAT BERJALAN */}
              <div className="hero-card relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#86EFAC] via-[#4ADE80] to-[#22C55E] p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-6 md:flex-row md:items-center">
                  <div className="w-full min-w-0 flex-1 space-y-5">
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-neutral-600">
                      Iuran Bulan Ini · {heroMonthName} {heroYear}
                    </span>
                    <h2 className="max-w-xl text-[26px] font-extrabold leading-snug text-neutral-900 sm:text-4xl sm:leading-tight">
                      {houses.length === 0
                        ? 'Belum ada unit rumah terdaftar.'
                        : `${paidThisMonthCount} dari ${houses.length} unit sudah lunas iuran bulan ini.`}
                    </h2>
                    <div className="hero-pill flex w-full max-w-xl items-center gap-2 rounded-full bg-white p-1.5 shadow-sm">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-900 text-white">
                        <Bell className="h-4 w-4" />
                      </span>
                      <div className="relative flex h-5 min-w-0 flex-1 items-center overflow-hidden">
                        {announcements.length === 0 ? (
                          <span className="text-xs italic text-neutral-400">Belum ada pengumuman atau pengingat aktif.</span>
                        ) : (
                          <div className="animate-marquee-text text-xs font-bold text-neutral-800">
                            {announcements.map((a) => `📢 ${a.text}`).join('     •     ')}
                          </div>
                        )}
                      </div>
                      {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                        <button
                          type="button"
                          onClick={handleOpenAddAnnouncement}
                          className="flex shrink-0 items-center gap-1 rounded-full bg-green-900 px-3.5 py-2 text-[11px] font-bold text-white hover:bg-green-800"
                        >
                          <Plus className="h-3.5 w-3.5" /> Tambah Teks
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="relative mx-auto h-36 w-36 shrink-0 md:mx-0">
                    <svg className="h-36 w-36 -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(20,83,45,0.15)" strokeWidth="10" />
                      <circle cx="60" cy="60" r="52" fill="none" stroke="#14532D" strokeWidth="10" strokeLinecap="round" strokeDasharray={ringCircumference} strokeDashoffset={ringCircumference * (1 - paidPct / 100)} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-extrabold text-neutral-900">{paidPct}%</span>
                      <span className="text-[10px] font-bold text-neutral-600">unit lunas</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* DAFTAR KELOLA PENGINGAT KHUSUS SUPERADMIN & BENDAHARA */}
              {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && announcements.length > 0 && (
                <div className="space-y-2 rounded-[2rem] bg-white p-5 shadow-sm">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    Kelola Notifikasi Pengingat (SuperAdmin & Bendahara):
                  </span>
                  <div className="space-y-1.5">
                    {announcements.map((ann) => (
                      <div
                        key={ann.id}
                        className="flex flex-col justify-between gap-2 rounded-2xl border border-neutral-100 bg-neutral-50 px-3 py-2 text-xs sm:flex-row sm:items-center"
                      >
                        <div className="flex-1 font-medium text-neutral-800">
                          <span>{ann.text}</span>
                          <span className="ml-2 font-mono text-[10px] text-neutral-400">({ann.updatedAt})</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditAnnouncement(ann)}
                            className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[10px] font-bold text-neutral-700 hover:bg-neutral-100"
                          >
                            <Edit className="w-3 h-3" /> Edit
                          </button>
                          {confirmDeleteAnnId === ann.id ? (
                            <div className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteAnnouncement(ann.id)}
                                className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white"
                              >
                                Hapus!
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteAnnId(null)}
                                className="rounded-full bg-neutral-200 px-1.5 py-0.5 text-[10px] font-bold text-neutral-700"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteAnnId(ann.id)}
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-100"
                            >
                              <Trash2 className="w-3 h-3" /> Hapus
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex flex-col justify-between rounded-[2rem] bg-green-900 p-6 text-white shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-400">Saldo Kas Akhir Resmi</span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white"><DollarSign className="h-4 w-4" /></span>
                  </div>
                  <div className="mt-4 text-[22px] font-extrabold leading-tight">{formatIDR(finalOfficialCashBalance)}</div>
                  <p className="mt-3 text-[10px] leading-tight text-neutral-400">Awal + Masuk - Realisasi Disetujui</p>
                </div>

                <div className="flex flex-col justify-between rounded-[2rem] bg-white p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-500">Pemasukan Resmi</span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700"><TrendingUp className="h-4 w-4" /></span>
                  </div>
                  <div className="mt-4 text-[22px] font-extrabold leading-tight text-neutral-900">{formatIDR(totalOfficialIncome)}</div>
                  <p className="mt-3 text-[10px] text-neutral-400">Iuran Warga & Pemasukan Lain</p>
                </div>

                <div className="flex flex-col justify-between rounded-[2rem] bg-white p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-500">Realisasi Pengeluaran</span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700"><TrendingDown className="h-4 w-4" /></span>
                  </div>
                  <div className="mt-4 text-[22px] font-extrabold leading-tight text-neutral-900">{formatIDR(totalRealizedExpense)}</div>
                  <p className="mt-3 text-[10px] text-neutral-400">Pengeluaran Disetujui & Dibayar</p>
                </div>

                <div className="flex flex-col justify-between rounded-[2rem] bg-[#F59E0B] p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-700">Pengajuan Pending</span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/10 text-neutral-900"><AlertCircle className="h-4 w-4" /></span>
                  </div>
                  <div className="mt-4 text-[22px] font-extrabold leading-tight text-neutral-900">{formatIDR(pendingExpenseAmount)}</div>
                  <p className="mt-3 text-[10px] font-medium text-neutral-600">Belum mengurangi saldo resmi</p>
                </div>
              </div>

              {/* BARIS PEMASUKAN LAIN & RESET TRANSAKSI */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white border border-slate-200 p-4 rounded-3xl shadow-sm gap-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Pemasukan Kas & Kontrol Transaksi</h3>
                  <p className="text-xs text-slate-500">Catat pemasukan kas lain, atau kelola / reset aktivitas transaksi satu per satu</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                    <button onClick={() => setShowAddOtherIncomeModal(true)} className="bg-green-900 hover:bg-green-800 text-white text-xs px-4 py-2 rounded-full font-bold flex items-center gap-1.5 shadow-md">
                      <Plus className="w-4 h-4" /> Catat Pemasukan Lain
                    </button>
                  )}
                  {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                    <button onClick={() => setShowResetTxModal(true)} className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs px-3.5 py-2 rounded-full font-bold flex items-center gap-1.5 shadow-sm">
                      <RotateCcw className="w-3.5 h-3.5" /> Kelola &amp; Reset Transaksi
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-[2rem] shadow-sm p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-600" /> Aktivitas Transaksi Terbaru (Resmi)
                  </h3>
                  <button onClick={() => setActiveTab('laporan')} className="text-xs font-bold text-neutral-900 hover:text-black">
                    Lihat Laporan Lengkap →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  {allTransactions.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-6">Belum ada transaksi tercatat. Silakan input data transaksi.</p>
                  ) : (
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                        <tr>
                          <th className="p-3">Ref ID</th>
                          <th className="p-3">Tanggal (WIB)</th>
                          <th className="p-3">Kategori & Uraian</th>
                          <th className="p-3">Jenis</th>
                          <th className="p-3 text-right">Nominal</th>
                          {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && <th className="p-3 text-center">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {allTransactions.map((tx, idx) => (
                          <tr key={idx}>
                            <td className="p-3 text-slate-500 font-bold">{tx.id}</td>
                            <td className="p-3 text-slate-500">{tx.date}</td>
                            <td className="p-3 font-sans font-medium text-slate-800">{tx.fullText}</td>
                            <td className="p-3">
                              <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold font-sans ${tx.type === 'PEMASUKAN' ? 'bg-[#86EFAC] text-neutral-900' : 'bg-rose-100 text-rose-800'}`}>
                                {tx.type}
                              </span>
                            </td>
                            <td className={`p-3 text-right font-bold ${tx.type === 'PEMASUKAN' ? 'text-emerald-700' : 'text-rose-700'}`}>
                              {tx.type === 'PEMASUKAN' ? '+' : '-'} {formatIDR(tx.amount)}
                            </td>
                            {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                              <td className="p-3 text-center font-sans">
                                <button onClick={() => handleEditTxOpen(tx)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-1.5 rounded-lg border border-slate-200 inline-flex items-center gap-1 text-[10px] font-bold">
                                  <Edit className="w-3 h-3" /> Edit
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'iuran_warga' && currentUser.role === 'WARGA' && (
            <div className="space-y-6">
              <div className="bg-white rounded-[2rem] shadow-sm p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-neutral-900" /> Rincian Iuran Warga & Bukti Kwitansi
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Riwayat pembayaran iuran kas perumahan atas nama <strong>{currentUser.name}</strong>
                  </p>
                </div>
                <div className="bg-[#86EFAC] px-4 py-2.5 rounded-2xl text-right">
                  <span className="text-[10px] font-bold text-neutral-700 uppercase block">Total Iuran Terbayar</span>
                  <span className="text-base font-black font-mono text-neutral-900">
                    {formatIDR(currentWargaBills.filter((b) => b.status === 'PAID').reduce((acc, c) => acc + c.amount, 0))}
                  </span>
                </div>
              </div>

              {currentWargaHouses.length === 0 ? (
                <div className="bg-white rounded-[2rem] shadow-sm p-10 text-center space-y-2">
                  <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">Data unit rumah untuk akun "{currentUser.name}" belum tertaut.</p>
                  <p className="text-[11px] text-slate-500">Silakan hubungi Admin atau Bendahara untuk memastikan nama penghuni di Data Warga sesuai dengan akun Anda.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentWargaHouses.map((h) => {
                      const unitPaidCount = bills.filter((b) => b.houseId === h.id && b.status === 'PAID').length;
                      return (
                        <div key={h.id} className="bg-white rounded-[2rem] shadow-sm p-5 shadow-sm flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-mono font-bold px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg">
                              {h.block} No. {h.number}
                            </span>
                            <h3 className="font-bold text-slate-900 text-sm mt-2">{h.residentName}</h3>
                            <p className="text-xs text-slate-500 font-mono">No. WA: {h.phone}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-slate-500 block">Bulan Lunas</span>
                            <span className="text-lg font-black font-mono text-emerald-700">{unitPaidCount} Bulan</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden shadow-sm">
                    <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
                      Daftar Rincian Pembayaran & Kwitansi Digital
                    </div>
                    <div className="overflow-x-auto">
                      {currentWargaBills.length === 0 ? (
                        <p className="text-center text-xs text-slate-400 py-8">Belum ada riwayat pembayaran iuran yang tercatat untuk unit Anda.</p>
                      ) : (
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px] border-b border-slate-200">
                            <tr>
                              <th className="p-3">No. Kwitansi</th>
                              <th className="p-3">Unit Rumah</th>
                              <th className="p-3">Periode Bulan</th>
                              <th className="p-3">Tanggal Bayar</th>
                              <th className="p-3 text-right">Nominal</th>
                              <th className="p-3 text-center">Status</th>
                              <th className="p-3 text-center">Bukti Kwitansi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono">
                            {currentWargaBills.map((b) => {
                              const unitObj = currentWargaHouses.find((h) => h.id === b.houseId) || currentWargaHouses[0];
                              return (
                                <tr key={b.id}>
                                  <td className="p-3 font-bold text-slate-700">{b.receiptNo}</td>
                                  <td className="p-3 font-sans font-semibold text-slate-800">
                                    {unitObj ? `${unitObj.block} No. ${unitObj.number}` : '-'}
                                  </td>
                                  <td className="p-3 font-sans font-bold text-slate-900">
                                    {b.periodMonth} {b.periodYear}
                                  </td>
                                  <td className="p-3 text-slate-500 text-[11px]">{b.paidAt}</td>
                                  <td className="p-3 text-right font-bold text-emerald-700">{formatIDR(b.amount)}</td>
                                  <td className="p-3 text-center font-sans">
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#86EFAC] text-neutral-900">
                                      ✓ {b.status === 'PAID' ? 'LUNAS' : b.status}
                                    </span>
                                  </td>
                                  <td className="p-3 text-center font-sans">
                                    {unitObj && (
                                      <button
                                        onClick={() => setSelectedReceipt({ bill: b, house: unitObj })}
                                        className="bg-green-900 hover:bg-green-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl inline-flex items-center gap-1 shadow-sm"
                                      >
                                        <FileText className="w-3 h-3" /> Lihat & Cetak Kwitansi
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'warga' && (
            <div className="space-y-6">
              <div className="bg-white rounded-[2rem] shadow-sm p-5 shadow-sm space-y-4">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                  <div>
                    <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                      <Home className="w-5 h-5 text-neutral-900" /> Master Data Warga & Unit Rumah
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">Total {houses.length} Unit Rumah Terdaftar</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                    <div className="relative flex-1 sm:w-56">
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Cari nama / unit rumah..."
                        value={houseSearchQuery}
                        onChange={(e) => setHouseSearchQuery(e.target.value)}
                        className="w-full text-xs pl-9 pr-3 py-2 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-800"
                      />
                    </div>

                    {/* TOMBOL BACKUP (DOWNLOAD) & IMPORT OTOMATIS (KHUSUS SUPERADMIN & BENDAHARA) */}
                    {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                      <>
                        <button
                          type="button"
                          onClick={handleDownloadHousesBackup}
                          className="bg-green-800 hover:bg-green-900 text-white text-xs px-3.5 py-2 rounded-full font-bold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                          title="Download seluruh data warga & unit rumah ke file JSON"
                        >
                          <Download className="w-3.5 h-3.5" /> Backup Data
                        </button>

                        <input
                          ref={houseFileInputRef}
                          type="file"
                          accept=".json,application/json"
                          onChange={handleImportHousesBackup}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => houseFileInputRef.current?.click()}
                          className="bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 text-xs px-3.5 py-2 rounded-full font-bold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                          title="Upload file JSON backup untuk memulihkan / menggabungkan data otomatis"
                        >
                          <Upload className="w-3.5 h-3.5" /> Import Otomatis
                        </button>
                      </>
                    )}

                    {['SUPERADMIN', 'ADMIN'].includes(currentUser.role) && (
                      <button onClick={() => setShowAddHouseModal(true)} className="bg-green-900 hover:bg-green-800 text-white text-xs px-4 py-2 rounded-full font-bold flex items-center justify-center gap-1.5 shadow-md whitespace-nowrap">
                        <Plus className="w-4 h-4" /> Tambah Unit Rumah
                      </button>
                    )}
                  </div>
                </div>

                {backupFeedback && (
                  <div
                    className={`p-3 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
                      backupFeedback.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      {backupFeedback.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      )}
                      <span>{backupFeedback.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBackupFeedback(null)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {houses.length === 0 ? (
                <div className="bg-white rounded-[2rem] shadow-sm p-12 text-center text-slate-400 text-xs">
                  Belum ada unit rumah terdaftar. Klik tombol <strong>"Tambah Unit Rumah"</strong> di atas untuk mulai menginput data rumah dan warga dari awal.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {houses
                    .filter(h => h.residentName.toLowerCase().includes(houseSearchQuery.toLowerCase()) || `${h.block} ${h.number}`.toLowerCase().includes(houseSearchQuery.toLowerCase()))
                    .map((h) => (
                      <div key={h.id} className="bg-white rounded-[2rem] shadow-sm p-5 shadow-sm space-y-3 relative">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold font-mono px-3 py-1 bg-slate-100 text-slate-800 rounded-xl">
                            Unit {h.block.replace('Blok ', '')}-{h.number}
                          </span>
                          <span className="text-[10px] font-bold px-2.5 py-0.5 bg-[#86EFAC] text-neutral-900 rounded-full">Dihuni</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{h.residentName}</h4>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">
                            No WA: {currentUser.role === 'WARGA' ? '08xxx' : h.phone}
                          </p>
                        </div>
                        {['SUPERADMIN', 'ADMIN'].includes(currentUser.role) && (
                          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button onClick={() => { setEditingHouse(h); setShowEditHouseModal(true); }} className="bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200">Edit</button>
                            <button onClick={() => handleDeleteHouse(h.id)} className="bg-rose-50 text-rose-700 text-xs font-bold px-3 py-1.5 rounded-xl border border-rose-200">Hapus</button>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'iuran' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm space-y-4">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                  <div>
                    <h2 className="font-bold text-slate-900 text-base">Pencatatan & Penagihan Iuran Warga</h2>
                    <p className="text-xs text-slate-500">Sistem Iuran Standar {formatIDR(systemConfig.defaultMonthlyFee)} / Bulan</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                    <div className="relative flex-1 sm:w-56">
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Cari unit / nama warga..."
                        value={iuranSearchQuery}
                        onChange={(e) => setIuranSearchQuery(e.target.value)}
                        className="w-full text-xs pl-9 pr-3 py-2 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-800"
                      />
                    </div>

                    {/* BACKUP & RESTORE IURAN WARGA (HANYA SUPERADMIN & BENDAHARA) */}
                    {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                      <>
                        <button
                          type="button"
                          onClick={handleDownloadIuranBackup}
                          className="bg-green-800 hover:bg-green-900 text-white text-xs px-3.5 py-2 rounded-full font-bold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                          title="Download backup seluruh pencatatan & pembayaran iuran warga"
                        >
                          <Download className="w-3.5 h-3.5" /> Backup Data
                        </button>

                        <input
                          ref={iuranFileInputRef}
                          type="file"
                          accept=".json,application/json"
                          onChange={handleImportIuranBackup}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => iuranFileInputRef.current?.click()}
                          className="bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 text-xs px-3.5 py-2 rounded-full font-bold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                          title="Upload & restore otomatis data backup iuran warga"
                        >
                          <Upload className="w-3.5 h-3.5" /> Import Otomatis
                        </button>
                      </>
                    )}

                    {['SUPERADMIN', 'PETUGAS', 'BENDAHARA'].includes(currentUser.role) && (
                      <button onClick={() => { setPaymentError(''); setShowPaymentModal(true); }} className="bg-green-900 hover:bg-green-800 text-white text-xs px-4 py-2 rounded-full font-bold flex items-center justify-center gap-1.5 shadow-md whitespace-nowrap">
                        <Plus className="w-4 h-4" /> Catat Pembayaran Iuran
                      </button>
                    )}
                  </div>
                </div>

                {iuranBackupFeedback && (
                  <div
                    className={`p-3 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
                      iuranBackupFeedback.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      {iuranBackupFeedback.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      )}
                      <span>{iuranBackupFeedback.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIuranBackupFeedback(null)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden shadow-sm">
                <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
                  Daftar Tagihan & Rekapan Iuran Per Unit Rumah
                </div>
                <div className="overflow-x-auto">
                  {houses.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-8">Belum ada unit rumah terdaftar.</p>
                  ) : (
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px] border-b border-slate-200">
                        <tr>
                          <th className="p-3">Unit Rumah / Nama Warga</th>
                          <th className="p-3 text-right">Nominal Bulanan</th>
                          <th className="p-3 text-center">Status Terakhir</th>
                          <th className="p-3 text-center">Aksi & Rekapan Pembayaran</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {houses
                          .filter(h => h.residentName.toLowerCase().includes(iuranSearchQuery.toLowerCase()) || `${h.block} ${h.number}`.toLowerCase().includes(iuranSearchQuery.toLowerCase()))
                          .map((h) => {
                            const unitBills = bills.filter(b => b.houseId === h.id);
                            const latestBill = unitBills[unitBills.length - 1];
                            const isPaid = latestBill && latestBill.status === 'PAID';

                            return (
                              <tr key={h.id}>
                                <td className="p-3 font-sans font-semibold text-slate-900">
                                  <span className="font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded mr-1.5 text-slate-800">
                                    {h.block.replace('Blok ', '')}-{h.number}
                                  </span>
                                  / {h.residentName}
                                </td>
                                <td className="p-3 text-right font-bold text-slate-800">Rp 5.000</td>
                                <td className="p-3 text-center font-sans">
                                  {isPaid ? (
                                    <span className="px-3 py-1 rounded-full text-[10px] font-black bg-[#86EFAC] text-neutral-900">✓ LUNAS</span>
                                  ) : (
                                    <span className="px-3 py-1 rounded-full text-[10px] font-black bg-rose-100 text-rose-800">✕ BELUM BAYAR</span>
                                  )}
                                </td>
                                <td className="p-3 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    {isPaid && (
                                      <button onClick={() => setSelectedReceipt({ bill: latestBill, house: h })} className="bg-green-900 hover:bg-green-800 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                                        <FileText className="w-3 h-3" /> Kwitansi
                                      </button>
                                    )}
                                    <button onClick={() => setShowDetailsModal(h)} className="bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                                      <Info className="w-3 h-3" /> Selengkapnya
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rekonsiliasi' && (
            <div className="space-y-6">
              <div className="bg-white rounded-[2rem] shadow-sm p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Penyetoran Petugas & Rekonsiliasi Kas</h2>
                  <p className="text-xs text-slate-500">Pencocokan Uang Fisik Tunai dan Rekening Bank</p>
                </div>
                {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleOpenAddBankBalance}
                      className="bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 text-xs px-4 py-2.5 rounded-full font-bold flex items-center gap-1.5 shadow-md"
                    >
                      <Plus className="w-4 h-4" /> Input Saldo Rekening Bank
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSettlementModal(true)}
                      className="bg-green-900 hover:bg-green-800 text-white text-xs px-4 py-2.5 rounded-full font-bold flex items-center gap-1.5 shadow-md"
                    >
                      <Plus className="w-4 h-4" /> Input Setoran Penagih
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-[2rem] shadow-sm p-6 shadow-sm space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm border-b pb-2">1. Posisi Kas Fisik & Bank</h3>
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border">
                      <div>
                        <span className="font-sans text-slate-600 block">Kas Tunai di Bendahara:</span>
                        {cashSettlements.length > 0 && (
                          <span className="font-sans text-[10px] text-slate-500">
                            Dari {cashSettlements.length} riwayat setoran petugas (total fisik diserahkan {formatIDR(totalSettledToTreasurer)})
                          </span>
                        )}
                      </div>
                      <strong>{formatIDR(cashInHandDisplay)}</strong>
                    </div>
                    <div className="flex justify-between items-center bg-green-50/70 p-3 rounded-xl border border-green-200">
                      <div>
                        <span className="font-sans text-slate-700 font-semibold block">Saldo Rekening Bank:</span>
                        <span className="font-sans text-[10px] text-slate-500">
                          {systemConfig.bankName} ({systemConfig.bankAccountNo})
                        </span>
                      </div>
                      <strong className="text-green-900">{formatIDR(totalBankBalanceFromEntries)}</strong>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-[2rem] shadow-sm p-6 shadow-sm space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm border-b pb-2">2. Hasil Rekonsiliasi Pembukuan</h3>
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border">
                      <span className="font-sans text-slate-600">Saldo Menurut Sistem:</span>
                      <strong>{formatIDR(finalOfficialCashBalance)}</strong>
                    </div>
                    <div className="flex justify-between items-center bg-[#F0FDF4] p-3 rounded-xl border border-[#86EFAC] text-neutral-900 font-bold">
                      <span className="font-sans">Selisih Rekonsiliasi:</span>
                      <strong>Rp 0 (COCOK / SEIMBANG)</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* BACKUP & IMPORT OTOMATIS DATA REKONSILIASI (KHUSUS SUPERADMIN & BENDAHARA) */}
              {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                <div className="bg-white rounded-[2rem] shadow-sm p-5 shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Backup & Import Otomatis Data Rekonsiliasi</h3>
                      <p className="text-xs text-slate-500">
                        Unduh cadangan riwayat setoran petugas, rincian saldo rekening bank, dan posisi kas — atau pulihkan/gabungkan dari file backup JSON. Import otomatis menyelaraskan Kas Tunai di Bendahara dari riwayat setoran hasil gabungan.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadRekonsiliasiBackup}
                        className="bg-green-800 hover:bg-green-900 text-white text-xs px-3.5 py-2 rounded-full font-bold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                        title="Download backup data penyetoran & rekonsiliasi kas ke file JSON"
                      >
                        <Download className="w-3.5 h-3.5" /> Backup Data
                      </button>
                      <input
                        ref={rekonsiliasiFileInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={handleImportRekonsiliasiBackup}
                        className="hidden"
                        aria-label="Pilih file backup rekonsiliasi kas"
                      />
                      <button
                        type="button"
                        onClick={() => rekonsiliasiFileInputRef.current?.click()}
                        className="bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 text-xs px-3.5 py-2 rounded-full font-bold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                        title="Upload file JSON backup rekonsiliasi untuk memulihkan / menggabungkan data otomatis"
                      >
                        <Upload className="w-3.5 h-3.5" /> Import Otomatis
                      </button>
                    </div>
                  </div>

                  {rekonsiliasiBackupFeedback && (
                    <div
                      className={`p-3 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
                        rekonsiliasiBackupFeedback.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-rose-50 border-rose-200 text-rose-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {rekonsiliasiBackupFeedback.type === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                        ) : (
                          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                        )}
                        <span>{rekonsiliasiBackupFeedback.message}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRekonsiliasiBackupFeedback(null)}
                        className="text-slate-400 hover:text-slate-600"
                        aria-label="Tutup pesan backup rekonsiliasi"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* DAFTAR RINCIAN SALDO REKENING BANK (EDIT & HAPUS OLEH SUPERADMIN & BENDAHARA) */}
              <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden shadow-sm p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                    Rincian Input Saldo Rekening Bank
                  </h3>
                  {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                    <button
                      type="button"
                      onClick={handleOpenAddBankBalance}
                      className="text-xs font-bold text-neutral-900 hover:text-black flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tambah Data Rekening
                    </button>
                  )}
                </div>

                {bankBalanceEntries.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">
                    Belum ada rincian saldo rekening bank yang diinput.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left font-mono">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b">
                        <tr>
                          <th className="p-3">Tanggal</th>
                          <th className="p-3">Nama Bank & No. Rekening</th>
                          <th className="p-3">Keterangan</th>
                          <th className="p-3 text-right">Nominal Saldo</th>
                          {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                            <th className="p-3 text-center">Aksi</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {bankBalanceEntries.map((entry) => (
                          <tr key={entry.id}>
                            <td className="p-3 text-slate-500">{entry.date}</td>
                            <td className="p-3 font-sans font-bold text-slate-800">
                              {entry.bankName}{' '}
                              <span className="font-mono font-normal text-slate-500">({entry.accountNo})</span>
                            </td>
                            <td className="p-3 font-sans text-slate-600">{entry.notes}</td>
                            <td className="p-3 text-right font-bold text-green-800">{formatIDR(entry.amount)}</td>
                            {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                              <td className="p-3 text-center font-sans">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditBankBalance(entry)}
                                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-slate-300 inline-flex items-center gap-1"
                                  >
                                    <Edit className="w-3 h-3" /> Edit
                                  </button>
                                  {confirmDeleteBankId === entry.id ? (
                                    <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-lg">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteBankBalance(entry.id)}
                                        className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded"
                                      >
                                        Hapus!
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteBankId(null)}
                                        className="bg-slate-200 text-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded"
                                      >
                                        Batal
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteBankId(entry.id)}
                                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-rose-200 inline-flex items-center gap-1"
                                    >
                                      <Trash2 className="w-3 h-3" /> Hapus
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {cashSettlements.length > 0 && (
                <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden shadow-sm p-5 space-y-3">
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Riwayat Setoran Penagih</h3>
                  <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left font-mono">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b">
                      <tr>
                        <th className="p-3">Tanggal Setor</th>
                        <th className="p-3">Petugas Penagih</th>
                        <th className="p-3 text-right">Total Terkumpul</th>
                        <th className="p-3 text-right">Fisik Diserah</th>
                        <th className="p-3 text-center">Status</th>
                        {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                          <th className="p-3 text-center font-sans">Aksi</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {cashSettlements.map((s) => (
                        <tr key={s.id}>
                          <td className="p-3 text-slate-500">{s.date}</td>
                          <td className="p-3 font-bold font-sans text-slate-800">{s.collectorName}</td>
                          <td className="p-3 text-right">{formatIDR(s.totalCollected)}</td>
                          <td className="p-3 text-right font-bold text-emerald-700">{formatIDR(s.handedAmount)}</td>
                          <td className="p-3 text-center font-sans">
                            {s.status === 'MISMATCH' ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">SELISIH {formatIDR(s.difference || 0)}</span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#86EFAC] text-neutral-900">VERIFIED</span>
                            )}
                          </td>
                          {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                            <td className="p-3 text-center font-sans">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditSettlement(s)}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-slate-300 inline-flex items-center gap-1"
                                >
                                  <Edit className="w-3 h-3" /> Edit
                                </button>
                                {confirmDeleteSettlementId === s.id ? (
                                  <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-lg">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSettlement(s.id)}
                                      className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded"
                                    >
                                      Hapus!
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteSettlementId(null)}
                                      className="bg-slate-200 text-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteSettlementId(s.id)}
                                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-rose-200 inline-flex items-center gap-1"
                                  >
                                    <Trash2 className="w-3 h-3" /> Hapus
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'pengeluaran' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white border border-slate-200 p-5 rounded-3xl shadow-sm gap-4">
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Pengeluaran & Persetujuan Kas</h2>
                  <p className="text-xs text-slate-500">Approval Ketua dan Sekretaris serta Bendahara</p>
                </div>
                {['SUPERADMIN', 'BENDAHARA', 'KETUA', 'SEKRETARIS'].includes(currentUser.role) && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewExpense({
                        date: new Date().toISOString().split('T')[0],
                        category: categories[0] || INITIAL_EXPENSE_CATEGORIES[0],
                        amount: '',
                        purpose: '',
                        description: '',
                        proofUrl: ''
                      });
                      setShowAddExpenseModal(true);
                    }}
                    className="bg-green-900 hover:bg-green-800 text-white text-xs px-4 py-2.5 rounded-full font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Ajukan Pengeluaran
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {expenseRequests.length === 0 ? (
                  <div className="bg-white rounded-[2rem] shadow-sm p-12 text-center text-slate-400 text-xs">
                    Belum ada pengajuan pengeluaran kas.
                  </div>
                ) : (
                  expenseRequests.map((req) => {
                    const ketuaOk = Boolean(req.approvals?.KETUA?.approved);
                    const sekretarisOk = Boolean(req.approvals?.SEKRETARIS?.approved);
                    const bendaharaOk = Boolean(req.approvals?.BENDAHARA?.approved);

                    return (
                      <div key={req.id} className="bg-white rounded-[2rem] shadow-sm p-5 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-3 gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-mono text-slate-400 uppercase">{req.id} • Tgl: {req.requestDate}</span>
                            </div>
                            <h3 className="font-bold text-slate-900 text-sm mt-1">{req.purpose}</h3>
                            <p className="text-xs text-slate-500">Kategori: {req.category} • Pengaju: {req.applicantName}</p>
                          </div>
                          <div className="flex flex-col sm:items-end gap-2">
                            <div className="text-left sm:text-right">
                              <div className="text-base font-bold font-mono text-rose-700">{formatIDR(req.amount)}</div>
                              <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${req.status === 'REALIZED' ? 'bg-[#86EFAC] text-neutral-900' : 'bg-amber-100 text-amber-800'}`}>
                                {req.status === 'REALIZED' ? 'APPROVED & REALIZED' : 'PENDING (MENUNGGU 3 PENGURUS INTI)'}
                              </span>
                            </div>

                            {/* AKSI EDIT & HAPUS (KHUSUS SUPERADMIN & BENDAHARA) */}
                            {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingExpense({
                                      ...req,
                                      amount: req.amount.toString()
                                    });
                                    setShowEditExpenseModal(true);
                                  }}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-slate-300 inline-flex items-center gap-1"
                                >
                                  <Edit className="w-3 h-3" /> Edit
                                </button>
                                {confirmDeleteExpenseId === req.id ? (
                                  <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-2 py-1 rounded-lg">
                                    <span className="text-[10px] text-rose-700 font-bold">Hapus data ini?</span>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteExpense(req.id)}
                                      className="text-[10px] bg-rose-600 hover:bg-rose-700 text-white px-2 py-0.5 rounded font-bold"
                                    >
                                      Ya, Hapus
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteExpenseId(null)}
                                      className="text-[10px] bg-slate-200 hover:bg-slate-300 text-slate-700 px-2 py-0.5 rounded font-bold"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteExpenseId(req.id)}
                                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-rose-200 inline-flex items-center gap-1"
                                  >
                                    <Trash2 className="w-3 h-3" /> Hapus
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-slate-600">{req.description}</p>

                        {/* NOTIFIKASI STATUS PERSETUJUAN 3 PENGURUS INTI */}
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                              <Bell className="w-3.5 h-3.5 text-amber-600" /> Status Persetujuan Pengurus Inti (Wajib 3 Setuju):
                            </span>
                            <span className="text-[10px] font-mono font-bold text-slate-500">
                              {[ketuaOk, sekretarisOk, bendaharaOk].filter(Boolean).length} / 3 Setuju
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                            {/* 1. KETUA */}
                            <div className={`p-2.5 rounded-xl border flex items-center justify-between ${ketuaOk ? 'bg-[#F0FDF4] border-[#86EFAC] text-neutral-900' : 'bg-white border-slate-200 text-slate-500'}`}>
                              <div>
                                <div className="font-bold text-[11px]">1. Ketua (Bapak Cece)</div>
                                <div className="text-[10px]">
                                  {ketuaOk ? `✓ Sudah Setuju (${req.approvals.KETUA.by})` : '⏳ Menunggu Persetujuan'}
                                </div>
                              </div>
                              {ketuaOk ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>

                            {/* 2. SEKRETARIS */}
                            <div className={`p-2.5 rounded-xl border flex items-center justify-between ${sekretarisOk ? 'bg-[#F0FDF4] border-[#86EFAC] text-neutral-900' : 'bg-white border-slate-200 text-slate-500'}`}>
                              <div>
                                <div className="font-bold text-[11px]">2. Sekretaris (Rahman)</div>
                                <div className="text-[10px]">
                                  {sekretarisOk ? `✓ Sudah Setuju (${req.approvals.SEKRETARIS.by})` : ketuaOk ? '⏳ Menunggu Sekretaris' : '🔒 Menunggu Ketua'}
                                </div>
                              </div>
                              {sekretarisOk ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />}
                            </div>

                            {/* 3. BENDAHARA */}
                            <div className={`p-2.5 rounded-xl border flex items-center justify-between ${bendaharaOk ? 'bg-[#F0FDF4] border-[#86EFAC] text-neutral-900' : 'bg-white border-slate-200 text-slate-500'}`}>
                              <div>
                                <div className="font-bold text-[11px]">3. Bendahara (Yana)</div>
                                <div className="text-[10px]">
                                  {bendaharaOk ? `✓ Sudah Setuju (${req.approvals.BENDAHARA.by})` : (ketuaOk && sekretarisOk) ? '⏳ Menunggu Bendahara' : '🔒 Menunggu Ketua & Sekretaris'}
                                </div>
                              </div>
                              {bendaharaOk ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />}
                            </div>
                          </div>
                        </div>

                        {/* TOMBOL AKSI PERSETUJUAN BERJENJANG */}
                        {req.status === 'PENDING' && (
                          <div className="pt-1 flex flex-wrap justify-end gap-2">
                            {!ketuaOk && ['KETUA', 'SUPERADMIN'].includes(currentUser.role) && (
                              <button
                                onClick={() => handleApproveExpenseRole(req.id, 'KETUA')}
                                className="bg-green-900 hover:bg-green-800 text-white text-xs px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-sm"
                              >
                                <Check className="w-4 h-4" /> Setujui sebagai Ketua
                              </button>
                            )}

                            {ketuaOk && !sekretarisOk && ['SEKRETARIS', 'SUPERADMIN'].includes(currentUser.role) && (
                              <button
                                onClick={() => handleApproveExpenseRole(req.id, 'SEKRETARIS')}
                                className="bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 text-xs px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-sm"
                              >
                                <Check className="w-4 h-4" /> Setujui sebagai Sekretaris
                              </button>
                            )}

                            {ketuaOk && sekretarisOk && !bendaharaOk && ['BENDAHARA', 'SUPERADMIN'].includes(currentUser.role) && (
                              <button
                                onClick={() => handleApproveExpenseRole(req.id, 'BENDAHARA')}
                                className="bg-green-900 hover:bg-green-800 text-white text-xs px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-sm"
                              >
                                <Check className="w-4 h-4" /> Setujui & Realisasikan (Bendahara)
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTab === 'master' && ['SUPERADMIN', 'ADMIN'].includes(currentUser.role) && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Kontrol Master & Pengaturan Sistem</h2>
                  <p className="text-xs text-slate-500">Kelola Akun Pengguna & Kategori Pengeluaran</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setShowAddCategoryModal(true)} className="bg-slate-800 text-white text-xs px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-sm">
                    <Plus className="w-3.5 h-3.5" /> Tambah Kategori
                  </button>
                  <button onClick={() => setShowAddUserModal(true)} className="bg-green-900 text-white text-xs px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-sm">
                    <UserCheck className="w-4 h-4" /> Tambah Pengguna Baru
                  </button>
                </div>
              </div>

              {/* EDIT / HAPUS KATEGORI OLEH SUPERADMIN */}
              <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden shadow-sm p-5 space-y-4">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Daftar Kategori Pengeluaran</h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat, idx) => (
                    <div key={idx} className="bg-[#86EFAC] text-neutral-900 border border-black/5 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2">
                      <span>{cat}</span>
                      {currentUser.role === 'SUPERADMIN' && (
                        <div className="flex items-center gap-1 border-l border-black/15 pl-1.5">
                          <button onClick={() => { setEditingCategory({ index: idx, oldName: cat, newName: cat }); setShowEditCategoryModal(true); }} className="p-0.5 text-slate-500 hover:text-slate-800" title="Edit Kategori">
                            <Edit className="w-3 h-3" />
                          </button>
                          <button onClick={() => handleDeleteCategory(idx, cat)} className="p-0.5 text-rose-500 hover:text-rose-700" title="Hapus Kategori">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* EDIT USER OLEH SUPERADMIN */}
              <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden shadow-sm p-5 space-y-3">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Daftar Akun Pengguna Terdaftar</h3>
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b">
                    <tr>
                      <th className="p-3">Username</th>
                      <th className="p-3">Nama Lengkap</th>
                      <th className="p-3">Role</th>
                      <th className="p-3 text-center">Status</th>
                      {currentUser.role === 'SUPERADMIN' && <th className="p-3 text-center">Aksi SuperAdmin</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y font-mono">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="p-3 font-bold text-slate-900">{u.username}</td>
                        <td className="p-3 font-sans font-semibold text-slate-800">{u.name}</td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 text-neutral-800">{u.role}</span></td>
                        <td className="p-3 text-center font-sans"><span className="text-[10px] font-bold text-neutral-900 bg-[#86EFAC] px-2 py-0.5 rounded-md">AKTIF</span></td>
                        {currentUser.role === 'SUPERADMIN' && (
                          <td className="p-3 text-center font-sans">
                            <div className="flex items-center justify-center gap-1">
                              <button onClick={() => { setEditingUser({ ...u, password: '' }); setShowEditUserModal(true); }} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-slate-300">
                                Edit
                              </button>
                              {u.id !== 'usr-00' && (
                                <button onClick={() => handleDeleteUser(u.id)} className="bg-rose-50 hover:bg-rose-100 text-rose-700 px-2 py-1 rounded-lg text-[10px] font-bold border border-rose-200">
                                  Hapus
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'laporan' && (
            <div className="space-y-6">
              {/* FILTER BAR & CETAK */}
              <div className="bg-white rounded-[2rem] shadow-sm p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
                <div>
                  <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <FileText className="w-5 h-5 text-neutral-900" /> Laporan Keuangan Transparan Bersama
                  </h2>
                  <p className="text-xs text-slate-500">Pilih rentang waktu laporan harian, bulanan, tahunan, atau keseluruhan</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <select
                    value={reportFilterType}
                    onChange={(e) => setReportFilterType(e.target.value)}
                    className="text-xs p-2.5 border rounded-xl font-bold bg-slate-50"
                  >
                    <option value="ALL">Semua Periode</option>
                    <option value="DAILY">Harian</option>
                    <option value="MONTHLY">Bulanan</option>
                    <option value="YEARLY">Tahunan</option>
                  </select>

                  {reportFilterType === 'DAILY' && (
                    <input
                      type="date"
                      value={reportFilterDate}
                      onChange={(e) => setReportFilterDate(e.target.value)}
                      className="text-xs p-2 border rounded-xl font-mono bg-slate-50"
                    />
                  )}

                  {reportFilterType === 'MONTHLY' && (
                    <div className="flex gap-1">
                      <select
                        value={reportFilterMonth}
                        onChange={(e) => setReportFilterMonth(e.target.value)}
                        className="text-xs p-2 border rounded-xl font-bold bg-slate-50"
                      >
                        {MONTH_NAMES.map((m, idx) => (
                          <option key={idx} value={idx + 1}>{m}</option>
                        ))}
                      </select>
                      <select
                        value={reportFilterYear}
                        onChange={(e) => setReportFilterYear(e.target.value)}
                        className="text-xs p-2 border rounded-xl font-bold bg-slate-50"
                      >
                        <option value="2026">2026</option>
                        <option value="2027">2027</option>
                      </select>
                    </div>
                  )}

                  {reportFilterType === 'YEARLY' && (
                    <select
                      value={reportFilterYear}
                      onChange={(e) => setReportFilterYear(e.target.value)}
                      className="text-xs p-2 border rounded-xl font-bold bg-slate-50"
                    >
                      <option value="2026">2026</option>
                      <option value="2027">2027</option>
                    </select>
                  )}

                  <button onClick={handleDownloadReportPdf} disabled={pdfBusy === 'laporan'} className="bg-green-900 hover:bg-green-800 disabled:opacity-60 text-white text-xs px-4 py-2.5 rounded-xl font-bold flex items-center gap-1.5 shadow-md">
                    <Printer className="w-4 h-4" /> {pdfBusy === 'laporan' ? 'Menyiapkan PDF…' : 'Cetak PDF'}
                  </button>
                </div>

                {pdfError && (
                  <p className="flex w-full items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {pdfError}
                  </p>
                )}
              </div>

              {/* DOKUMEN LAPORAN UTAMA */}
              <div id="laporan-doc" className="doc-paper bg-white rounded-[2rem] shadow-sm p-8 shadow-sm space-y-6 print-report-container">
                <div className="flex justify-between items-center border-b-2 border-green-900 pb-4">
                  <LogoBumiArsakha className="h-16" showSubtext={true} isDarkBg={false} />
                  <div className="text-right">
                    <h3 className="font-serif font-black text-lg text-slate-900 uppercase">LAPORAN KEUANGAN KAS PERUMAHAN</h3>
                    <p className="text-xs text-slate-600 font-semibold uppercase">
                      Periode Filter: {reportFilterType === 'ALL' ? 'Keseluruhan' : reportFilterType === 'DAILY' ? `Harian (${reportFilterDate})` : reportFilterType === 'MONTHLY' ? `Bulanan (${MONTH_NAMES[reportFilterMonth - 1]} ${reportFilterYear})` : `Tahunan (${reportFilterYear})`}
                    </p>
                  </div>
                </div>

                {/* RINGKASAN KEUANGAN */}
                <div className="grid grid-cols-3 gap-4 font-mono">
                  <div className="bg-slate-50 p-4 rounded-2xl border">
                    <span className="text-[10px] text-slate-500 font-sans block">Total Pemasukan:</span>
                    <strong className="text-lg font-bold text-emerald-800">{formatIDR(filteredTotalIncome)}</strong>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border">
                    <span className="text-[10px] text-slate-500 font-sans block">Total Pengeluaran:</span>
                    <strong className="text-lg font-bold text-rose-700">{formatIDR(filteredTotalExpense)}</strong>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 text-emerald-900">
                    <span className="text-[10px] text-emerald-800 font-sans block">Saldo Periode Ini:</span>
                    <strong className="text-xl font-black text-emerald-800">{formatIDR(filteredNetBalance)}</strong>
                  </div>
                </div>

                {/* RINCIAN PEMASUKAN */}
                <div className="space-y-3 pt-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b pb-1">
                    A. Rincian Pemasukan Kas
                  </h4>
                  <div className="overflow-x-auto">
                    {filteredIncomes.length === 0 ? (
                      <p className="text-xs text-slate-400 py-3 italic">Tidak ada data pemasukan pada periode ini.</p>
                    ) : (
                      <table className="w-full text-xs text-left font-mono border">
                        <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px] border-b">
                          <tr>
                            <th className="p-2.5">Tanggal</th>
                            <th className="p-2.5">Kategori / Sumber</th>
                            <th className="p-2.5">Uraian / Keterangan</th>
                            <th className="p-2.5 text-right">Nominal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {filteredIncomes.map((inc, i) => (
                            <tr key={i}>
                              <td className="p-2.5 text-slate-500">{inc.date}</td>
                              <td className="p-2.5 font-bold font-sans text-slate-800">{inc.category}</td>
                              <td className="p-2.5 font-sans text-slate-600">{inc.description}</td>
                              <td className="p-2.5 text-right font-bold text-emerald-700">{formatIDR(inc.amount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {/* RINCIAN PENGELUARAN */}
                <div className="space-y-3 pt-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b pb-1">
                    B. Rincian Pengeluaran Kas (Disetujui)
                  </h4>
                  <div className="overflow-x-auto">
                    {filteredExpenses.length === 0 ? (
                      <p className="text-xs text-slate-400 py-3 italic">Tidak ada data pengeluaran pada periode ini.</p>
                    ) : (
                      <table className="w-full text-xs text-left font-mono border">
                        <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px] border-b">
                          <tr>
                            <th className="p-2.5">Tanggal Realisasi</th>
                            <th className="p-2.5">Kategori</th>
                            <th className="p-2.5">Keperluan & Pengaju</th>
                            <th className="p-2.5 text-right">Nominal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {filteredExpenses.map((exp, i) => (
                            <tr key={i}>
                              <td className="p-2.5 text-slate-500">{exp.realizedDate || exp.requestDate}</td>
                              <td className="p-2.5 font-bold font-sans text-slate-800">{exp.category}</td>
                              <td className="p-2.5 font-sans text-slate-600">{exp.purpose} ({exp.applicantName})</td>
                              <td className="p-2.5 text-right font-bold text-rose-700">{formatIDR(exp.amount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {/* TANDA TANGAN & STEMPEL */}
                <div className="grid grid-cols-3 gap-4 text-center text-xs pt-8 border-t relative items-end">
                  <div className="relative flex flex-col items-center justify-end h-36">
                    <p className="text-slate-500 mb-auto font-medium z-10">Ketua Perumahan,</p>
                    <div className="relative my-1 flex justify-center items-center h-20 w-full">
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                        <SealStempelOfficial size="w-28 h-28" opacity="opacity-90" />
                      </div>
                    </div>
                    <p className="font-bold text-slate-900 underline z-10 relative">Bapak Cece</p>
                  </div>
                  <div className="relative flex flex-col items-center justify-end h-36">
                    <p className="text-slate-500 mb-auto font-medium">Sekretaris,</p>
                    <div className="h-20 w-full"></div>
                    <p className="font-bold text-slate-900 underline">Rahman</p>
                  </div>
                  <div className="relative flex flex-col items-center justify-end h-36">
                    <p className="text-slate-500 mb-auto font-medium">Bendahara Kas,</p>
                    <div className="h-20 w-full"></div>
                    <p className="font-bold text-slate-900 underline">Yana</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'audit' && currentUser.role === 'SUPERADMIN' && (
            <div className="space-y-6">
              <div className="bg-white rounded-[2rem] shadow-sm p-5 shadow-sm">
                <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Shield className="w-5 h-5 text-neutral-900" /> Audit Log System
                </h2>
              </div>
              <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden shadow-sm p-6">
                {auditLogs.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center">Belum ada aktivitas audit tercatat.</p>
                ) : (
                  <table className="w-full text-xs text-left font-mono">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b">
                      <tr>
                        <th className="p-3">Waktu</th>
                        <th className="p-3">User</th>
                        <th className="p-3">Aksi</th>
                        <th className="p-3">Detail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {auditLogs.map((l) => (
                        <tr key={l.id}>
                          <td className="p-3 text-slate-500">{l.timestamp}</td>
                          <td className="p-3 font-bold text-slate-800">{l.user}</td>
                          <td className="p-3">{l.action}</td>
                          <td className="p-3 font-sans text-slate-600">{l.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
      </div>

      {/* MODAL EDIT TRANSAKSI (z lebih tinggi agar bisa dibuka dari dalam modal Kelola & Reset Transaksi) */}
      {showEditTxModal && editingTx && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Edit Data Transaksi ({editingTx.id})</h3>
              <button onClick={() => setShowEditTxModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveTxEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis & Kategori Transaksi</label>
                <input type="text" disabled value={`${editingTx.type} - ${editingTx.category}`} className="w-full text-xs p-2.5 border rounded-xl bg-slate-100 font-bold text-slate-600 cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Transaksi</label>
                <input type="text" required value={editingTx.date} onChange={(e) => setEditingTx({ ...editingTx, date: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Uraian / Keterangan</label>
                <input type="text" required value={editingTx.description} onChange={(e) => setEditingTx({ ...editingTx, description: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal Transaksi (Rp)</label>
                <input type="number" required value={editingTx.amount} onChange={(e) => setEditingTx({ ...editingTx, amount: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono font-bold text-emerald-800" />
              </div>
              <button type="submit" className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Perubahan Transaksi</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT KWITANSI/TAGIHAN IURAN (Hanya SuperAdmin & Bendahara) */}
      {showEditBillModal && editingBill && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Edit Data Kwitansi / Tagihan Iuran</h3>
              <button onClick={() => setShowEditBillModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveBillEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">No. Kwitansi</label>
                <input type="text" disabled value={editingBill.receiptNo} className="w-full text-xs p-2.5 border rounded-xl bg-slate-100 font-mono font-bold" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bulan</label>
                  <select
                    value={editingBill.periodMonth}
                    onChange={(e) => setEditingBill({ ...editingBill, periodMonth: e.target.value })}
                    className="w-full text-xs p-2.5 border rounded-xl font-bold bg-white"
                  >
                    {MONTH_NAMES.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun</label>
                  <select
                    value={editingBill.periodYear}
                    onChange={(e) => setEditingBill({ ...editingBill, periodYear: e.target.value })}
                    className="w-full text-xs p-2.5 border rounded-xl font-bold bg-white"
                  >
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal (Rp)</label>
                <input
                  type="number"
                  required
                  value={editingBill.amount}
                  onChange={(e) => setEditingBill({ ...editingBill, amount: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl font-mono font-bold text-emerald-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={editingBill.status}
                  onChange={(e) => setEditingBill({ ...editingBill, status: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl font-bold bg-white"
                >
                  <option value="PAID">PAID (Lunas)</option>
                  <option value="EXEMPTED">EXEMPTED (Bebas / Dispensasi)</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Perubahan Kwitansi</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KELOLA & RESET TRANSAKSI: pilih manual transaksi yang mau
          diedit / dihapus, atau reset semuanya. Saldo kas akhir resmi
          dihitung langsung dari data transaksi, jadi setiap edit / hapus
          di sini otomatis tersinkron dengan saldo kas. */}
      {showResetTxModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 border-b pb-3">
              <div className="flex items-center gap-3 text-rose-700">
                <RotateCcw className="w-6 h-6 shrink-0" />
                <h3 className="font-bold text-slate-900 text-sm">Kelola &amp; Reset Transaksi</h3>
              </div>
              <button
                type="button"
                onClick={() => { setShowResetTxModal(false); setConfirmDeleteSelectedTx(false); setConfirmResetAllTx(false); }}
                aria-label="Tutup kelola transaksi"
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-1 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Saldo Kas Akhir Resmi Saat Ini</span>
              <span className="font-mono text-base font-black text-emerald-900">{formatIDR(finalOfficialCashBalance)}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Centang transaksi yang mau dihapus, atau klik Edit untuk mengubah nominal / tanggal / uraiannya.
              Setiap perubahan langsung tersinkron dengan saldo kas di atas. Menghapus transaksi iuran juga
              membatalkan kwitansi iuran terkait agar status lunas warga tetap selaras.
            </p>

            {allTransactions.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">Belum ada transaksi tercatat.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua transaksi"
                      checked={selectedTxKeys.length === allTransactions.length}
                      onChange={(e) => setSelectedTxKeys(e.target.checked ? allTransactions.map((tx) => txSelectKey(tx)) : [])}
                      className="h-4 w-4 accent-rose-700"
                    />
                    Pilih Semua ({allTransactions.length} transaksi)
                  </label>
                  {selectedTxKeys.length > 0 && (
                    confirmDeleteSelectedTx ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-rose-700">Hapus {selectedTxKeys.length} transaksi?</span>
                        <button type="button" onClick={handleDeleteSelectedTransactions} className="rounded-full bg-rose-700 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm">
                          Ya, Hapus
                        </button>
                        <button type="button" onClick={() => setConfirmDeleteSelectedTx(false)} className="rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 border">
                          Batal
                        </button>
                      </span>
                    ) : (
                      <button type="button" onClick={() => setConfirmDeleteSelectedTx(true)} className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-sm hover:bg-rose-700">
                        <Trash2 className="h-3.5 w-3.5" /> Hapus Terpilih ({selectedTxKeys.length})
                      </button>
                    )
                  )}
                </div>

                <div className="-mr-1 flex-1 overflow-y-auto pr-1">
                  <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
                    {allTransactions.map((tx) => {
                      const key = txSelectKey(tx);
                      const checked = selectedTxKeys.includes(key);
                      return (
                        <div key={key} className={`flex items-center gap-2.5 px-3 py-2.5 ${checked ? 'bg-rose-50/60' : ''}`}>
                          <input
                            type="checkbox"
                            aria-label={`Pilih transaksi ${tx.id}`}
                            checked={checked}
                            onChange={() => toggleTxSelection(tx)}
                            className="h-4 w-4 shrink-0 accent-rose-700"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-sans text-xs font-bold text-slate-800">{tx.fullText}</p>
                            <p className="font-mono text-[10px] text-slate-400">{tx.id} · {tx.date}</p>
                          </div>
                          <span className={`hidden shrink-0 rounded-md px-2 py-0.5 font-sans text-[10px] font-bold sm:inline-block ${tx.type === 'PEMASUKAN' ? 'bg-[#86EFAC] text-neutral-900' : 'bg-rose-100 text-rose-800'}`}>
                            {tx.type}
                          </span>
                          <span className={`shrink-0 font-mono text-xs font-bold ${tx.type === 'PEMASUKAN' ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {tx.type === 'PEMASUKAN' ? '+' : '-'} {formatIDR(tx.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleEditTxOpen(tx)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-200"
                          >
                            <Edit className="w-3 h-3" /> Edit
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div className="space-y-3 border-t border-slate-100 pt-3">
              <p className="text-xs leading-relaxed text-slate-600">
                <strong className="text-rose-700">Reset semua:</strong> menghapus seluruh riwayat aktivitas transaksi kas
                (pemasukan, iuran, pengeluaran, dan setoran) sehingga saldo kas menjadi <strong>Rp 0</strong>.
                Master Data Warga, Unit Rumah, Pengguna, dan Kategori Pengeluaran tidak ikut terhapus.
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => { setShowResetTxModal(false); setConfirmDeleteSelectedTx(false); setConfirmResetAllTx(false); }} className="rounded-xl border bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700">
                  Tutup
                </button>
                {confirmResetAllTx ? (
                  <>
                    <span className="self-center text-[11px] font-bold text-rose-700">Yakin reset semua transaksi?</span>
                    <button type="button" onClick={handleResetTransactions} className="rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-rose-800">
                      Ya, Reset Menjadi Rp 0
                    </button>
                    <button type="button" onClick={() => setConfirmResetAllTx(false)} className="rounded-xl border bg-white px-4 py-2 text-xs font-bold text-slate-600">
                      Batal
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirmResetAllTx(true)} className="rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-rose-800">
                    Reset Semua Menjadi Rp 0
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KWITANSI OFFICIAL */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 print-receipt-modal-wrapper">
          <div className="doc-paper bg-white rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative border border-slate-200 print-receipt-modal-box">
            <div className="flex justify-between items-center no-print border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Kwitansi Tanda Bukti Pembayaran Resmi</h3>
              <button onClick={() => setSelectedReceipt(null)} aria-label="Tutup kwitansi" className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div id="kwitansi-doc" className="border-2 border-green-600 rounded-2xl p-6 relative bg-gradient-to-b from-green-50/30 via-white to-green-50/50 space-y-4 shadow-inner">
              <div className="flex justify-between items-start">
                <LogoBumiArsakha className="h-12" showSubtext={false} isDarkBg={false} />
                <div className="text-right">
                  <span className="text-[10px] font-sans italic text-green-800 font-bold block">Bersama Membangun Lingkungan yang Nyaman</span>
                </div>
              </div>

              <div className="text-center py-1 bg-green-900 text-white rounded-lg font-black text-sm tracking-widest uppercase shadow-sm">
                — KWITANSI TANDA BUKTI PEMBAYARAN —
              </div>

              <div className="grid grid-cols-2 text-xs gap-y-1.5 font-mono pt-1 text-slate-800">
                <div><span className="text-slate-500 font-sans inline-block w-28">No. Kwitansi</span>: <strong>{selectedReceipt.bill.receiptNo}</strong></div>
                <div><span className="text-slate-500 font-sans inline-block w-28">Tanggal</span>: {selectedReceipt.bill.paidAt}</div>
                <div><span className="text-slate-500 font-sans inline-block w-28">Nama Warga</span>: <strong>{selectedReceipt.house.residentName}</strong></div>
                <div><span className="text-slate-500 font-sans inline-block w-28">Blok / No. Rumah</span>: <strong>{selectedReceipt.house.block} No. {selectedReceipt.house.number}</strong></div>
              </div>

              <div className="border border-green-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-green-100 text-green-900 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-2.5 w-12 text-center">No.</th>
                      <th className="p-2.5">Perihal</th>
                      <th className="p-2.5 text-right w-36">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-green-100 font-mono">
                    <tr>
                      <td className="p-2.5 text-center">1</td>
                      <td className="p-2.5 font-sans">Iuran Kas Bulanan Perumahan Bulan {receiptPerihal(selectedReceipt.bill)}</td>
                      <td className="p-2.5 text-right font-bold">{formatIDR(selectedReceipt.bill.amount)}</td>
                    </tr>
                    <tr className="bg-green-50 font-bold">
                      <td colSpan={2} className="p-2.5 text-right font-sans">Total Pembayaran:</td>
                      <td className="p-2.5 text-right font-black text-green-900">{formatIDR(selectedReceipt.bill.amount)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-end pt-4 text-[11px]">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 border-2 border-emerald-600 text-emerald-800 font-black px-3.5 py-1.5 rounded-xl bg-white text-xs tracking-wider shadow-sm transform rotate-[-3deg]">
                    <Check className="w-4 h-4 stroke-[3]" /> SUDAH BAYAR
                  </div>
                  <p className="text-slate-500 italic text-[10px] max-w-xs leading-relaxed">
                    Terima kasih atas pembayaran iuran bulanan Anda.<br />Semoga kebersamaan kita selalu terjaga.
                  </p>
                </div>

                <div className="text-center relative min-w-[160px]">
                  <p className="text-slate-600 font-medium text-[10px]">Petugas Penerima,</p>
                  <div className="relative h-16 flex items-center justify-center my-1">
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                      <SealStempelOfficial size="w-20 h-20" opacity="opacity-90" />
                    </div>
                  </div>
                  <p className="font-bold text-slate-900 underline z-10 relative">{selectedReceipt.bill.collectorName || 'Erus'}</p>
                  <p className="text-[9px] text-slate-400">Perumahan Bumi Arsakha Permai</p>
                </div>
              </div>
            </div>

            {pdfError && (
              <p className="no-print flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" /> {pdfError}
              </p>
            )}
            <div className="flex justify-end gap-3 no-print">
              <button onClick={handleDownloadReceiptPdf} disabled={pdfBusy === 'kwitansi'} className="bg-green-900 hover:bg-green-800 disabled:opacity-60 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md">
                <Printer className="w-4 h-4" /> {pdfBusy === 'kwitansi' ? 'Menyiapkan PDF…' : 'Cetak / Simpan PDF Kwitansi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PEMASUKAN KAS LAIN */}
      {showAddOtherIncomeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Pencatatan Pemasukan Kas Lainnya</h3>
              <button onClick={() => setShowAddOtherIncomeModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddOtherIncome} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Asal Dana / Kategori</label>
                <input type="text" required placeholder="Contoh: Sumbangan Donatur / Bantuan Pemkab" value={newOtherIncome.source} onChange={(e) => setNewOtherIncome({ ...newOtherIncome, source: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-bold" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Pengirim / Pembayar / Donatur</label>
                <input type="text" required placeholder="Nama Lengkap / Instansi" value={newOtherIncome.payerName} onChange={(e) => setNewOtherIncome({ ...newOtherIncome, payerName: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Penerimaan</label>
                <input type="date" required value={newOtherIncome.date} onChange={(e) => setNewOtherIncome({ ...newOtherIncome, date: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal Penerimaan (Rp)</label>
                <input type="number" required placeholder="100000" value={newOtherIncome.amount} onChange={(e) => setNewOtherIncome({ ...newOtherIncome, amount: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan Catatan Detail</label>
                <textarea rows={2} placeholder="Keterangan tambahan..." value={newOtherIncome.description} onChange={(e) => setNewOtherIncome({ ...newOtherIncome, description: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <button type="submit" className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Pemasukan Lain</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL REKAPAN "SELENGKAPNYA" PER UNIT */}
      {showDetailsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Rekapan Pembayaran Iuran Warga</h3>
                <p className="text-xs text-slate-500 font-mono">
                  Unit {showDetailsModal.block} No. {showDetailsModal.number} - {showDetailsModal.residentName}
                </p>
              </div>
              <button onClick={() => { setShowDetailsModal(null); setConfirmDeleteBillId(null); }} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-3">
              <div className="bg-slate-50 p-3 rounded-2xl border flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-600">Total Pembayaran Terakumulasi:</span>
                <span className="font-mono font-bold text-emerald-800 text-sm">
                  {formatIDR(bills.filter(b => b.houseId === showDetailsModal.id).reduce((acc, c) => acc + c.amount, 0))}
                </span>
              </div>

              <div className="border rounded-2xl overflow-hidden max-h-60 overflow-y-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px] border-b">
                    <tr>
                      <th className="p-2.5">Bulan / Tahun</th>
                      <th className="p-2.5">Tanggal Bayar</th>
                      <th className="p-2.5 text-right">Nominal</th>
                      <th className="p-2.5 text-center">Status</th>
                      <th className="p-2.5 text-center">Aksi (Kwitansi / Edit / Hapus)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y font-mono">
                    {bills.filter(b => b.houseId === showDetailsModal.id).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-slate-400 font-sans">Belum ada riwayat pembayaran iuran.</td>
                      </tr>
                    ) : (
                      bills.filter(b => b.houseId === showDetailsModal.id).map((b) => (
                        <tr key={b.id}>
                          <td className="p-2.5 font-bold">{b.periodMonth} {b.periodYear}</td>
                          <td className="p-2.5 text-slate-500 text-[10px]">{b.paidAt}</td>
                          <td className="p-2.5 text-right font-bold text-emerald-700">{formatIDR(b.amount)}</td>
                          <td className="p-2.5 text-center font-sans">
                            <span className="px-2 py-0.5 rounded text-[9px] font-black bg-[#86EFAC] text-neutral-900">
                              {b.status}
                            </span>
                          </td>
                          <td className="p-2.5 text-center font-sans">
                            <div className="flex items-center justify-center gap-1.5 flex-wrap">
                              <button
                                onClick={() => setSelectedReceipt({ bill: b, house: showDetailsModal })}
                                className="bg-green-900 hover:bg-green-800 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 shadow-sm"
                              >
                                <FileText className="w-3 h-3" /> Kwitansi
                              </button>
                              {['SUPERADMIN', 'BENDAHARA'].includes(currentUser.role) && (
                                <>
                                  <button
                                    onClick={() => { setEditingBill(b); setShowEditBillModal(true); }}
                                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 border border-slate-300"
                                  >
                                    <Edit className="w-3 h-3" /> Edit
                                  </button>
                                  {confirmDeleteBillId === b.id ? (
                                    <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-lg">
                                      <button onClick={() => handleDeleteBill(b.id)} className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">Hapus!</button>
                                      <button onClick={() => setConfirmDeleteBillId(null)} className="bg-slate-200 text-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded">Batal</button>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => setConfirmDeleteBillId(b.id)}
                                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 border border-rose-200"
                                    >
                                      <Trash2 className="w-3 h-3" /> Hapus
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDIT USER */}
      {showEditUserModal && editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Edit Data Pengguna (SuperAdmin)</h3>
              <button onClick={() => setShowEditUserModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdateUser} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                <input type="text" required value={editingUser.username} onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input type="text" required value={editingUser.name} onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role / Hak Akses</label>
                <select value={editingUser.role} onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-bold">
                  <option value="WARGA">WARGA</option>
                  <option value="PETUGAS">PETUGAS</option>
                  <option value="BENDAHARA">BENDAHARA</option>
                  <option value="SEKRETARIS">SEKRETARIS</option>
                  <option value="KETUA">KETUA</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPERADMIN">SUPERADMIN</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password Baru (kosongkan bila tidak diganti)</label>
                <input type="text" value={editingUser.password || ''} placeholder="Kosongkan bila tidak diganti" onChange={(e) => setEditingUser({ ...editingUser, password: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <button type="submit" className="w-full bg-green-900 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Perubahan User</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT KATEGORI */}
      {showEditCategoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Edit Kategori Pengeluaran</h3>
              <button onClick={() => setShowEditCategoryModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdateCategory} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kategori</label>
                <input type="text" required value={editingCategory.newName} onChange={(e) => setEditingCategory({ ...editingCategory, newName: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Nama Kategori</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PEMBAYARAN IURAN */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Pencatatan Pembayaran Iuran</h3>
              <button onClick={() => setShowPaymentModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>

            {paymentError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{paymentError}</span>
              </div>
            )}

            <form onSubmit={handleRecordPayment} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pilih Unit Rumah</label>
                <select required value={selectedHouseForPayment} onChange={(e) => setSelectedHouseForPayment(e.target.value)} className="w-full text-xs p-2.5 border rounded-xl font-bold bg-slate-50">
                  <option value="">-- Pilih Unit / Warga --</option>
                  {houses.map((h) => (
                    <option key={h.id} value={h.id}>{h.block} No. {h.number} - {h.residentName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mulai Bulan</label>
                  <select value={startMonth} onChange={(e) => setStartMonth(parseInt(e.target.value))} className="w-full text-xs p-2.5 border rounded-xl font-bold">
                    {MONTH_NAMES.map((m, idx) => (
                      <option key={idx} value={idx + 1}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun</label>
                  <select value={startYear} onChange={(e) => setStartYear(parseInt(e.target.value))} className="w-full text-xs p-2.5 border rounded-xl font-bold">
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Durasi (Jumlah Bulan)</label>
                <select value={paymentMonths} onChange={(e) => setPaymentMonths(parseInt(e.target.value))} className="w-full text-xs p-2.5 border rounded-xl font-bold">
                  <option value={1}>1 Bulan (Rp 5.000)</option>
                  <option value={3}>3 Bulan (Rp 15.000)</option>
                  <option value={6}>6 Bulan (Rp 30.000)</option>
                  <option value={12}>12 Bulan (Rp 60.000)</option>
                </select>
              </div>

              {currentUser.role === 'SUPERADMIN' && (
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl space-y-2">
                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-amber-700" /> Opsi Khusus SuperAdmin (Edit Status/Tanggal)
                  </span>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1">Set Status Khusus</label>
                    <select value={superAdminCustomStatus} onChange={(e) => setSuperAdminCustomStatus(e.target.value)} className="w-full text-xs p-2 border rounded-xl bg-white font-bold">
                      <option value="PAID">PAID (Lunas)</option>
                      <option value="EXEMPTED">EXEMPTED (Bebas Iuran / Dispensasi)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1">Tanggal Bayar Manual (Opsional)</label>
                    <input type="text" placeholder="2026-10-16 09:30:00" value={superAdminCustomDate} onChange={(e) => setSuperAdminCustomDate(e.target.value)} className="w-full text-xs p-2 border rounded-xl bg-white font-mono" />
                  </div>
                </div>
              )}

              <button type="submit" className="w-full bg-green-900 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Proses Pembayaran & Cetak Kwitansi</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH UNIT RUMAH */}
      {showAddHouseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Tambah Unit Rumah Baru</h3>
              <button onClick={() => setShowAddHouseModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddHouse} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Blok Rumah</label>
                <select value={newHouse.block} onChange={(e) => setNewHouse({ ...newHouse, block: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-bold">
                  {['Blok A', 'Blok B', 'Blok C', 'Blok D', 'Blok E', 'Blok F', 'Blok G', 'Blok H', 'Blok I', 'Blok J', 'Blok K', 'Blok L', 'Blok M'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Rumah</label>
                <input type="text" required placeholder="01" value={newHouse.number} onChange={(e) => setNewHouse({ ...newHouse, number: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Penghuni Warga</label>
                <input type="text" required placeholder="Nama Lengkap Warga" value={newHouse.residentName} onChange={(e) => setNewHouse({ ...newHouse, residentName: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor WhatsApp / HP</label>
                <input type="text" placeholder="08123456789" value={newHouse.phone} onChange={(e) => setNewHouse({ ...newHouse, phone: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <button type="submit" className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Unit Rumah</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT UNIT RUMAH */}
      {showEditHouseModal && editingHouse && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Edit Data Unit Rumah</h3>
              <button onClick={() => setShowEditHouseModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdateHouse} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Blok Rumah</label>
                <select value={editingHouse.block} onChange={(e) => setEditingHouse({ ...editingHouse, block: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-bold">
                  {['Blok A', 'Blok B', 'Blok C', 'Blok D', 'Blok E', 'Blok F', 'Blok G', 'Blok H', 'Blok I', 'Blok J', 'Blok K', 'Blok L', 'Blok M'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Rumah</label>
                <input type="text" required value={editingHouse.number} onChange={(e) => setEditingHouse({ ...editingHouse, number: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Penghuni Warga</label>
                <input type="text" required value={editingHouse.residentName} onChange={(e) => setEditingHouse({ ...editingHouse, residentName: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor WhatsApp / HP</label>
                <input type="text" value={editingHouse.phone} onChange={(e) => setEditingHouse({ ...editingHouse, phone: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <button type="submit" className="w-full bg-green-900 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Perubahan Unit</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH KATEGORI */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Tambah Kategori Pengeluaran</h3>
              <button onClick={() => setShowAddCategoryModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddCategory} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kategori Baru</label>
                <input type="text" required placeholder="Contoh: Perbaikan PJU" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Kategori</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH PENGGUNA */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Tambah Pengguna Baru</h3>
              <button onClick={() => setShowAddUserModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddUser} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Username Login</label>
                <input type="text" required placeholder="username" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input type="text" required placeholder="Nama Lengkap" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role / Hak Akses</label>
                <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-bold">
                  <option value="WARGA">WARGA</option>
                  <option value="PETUGAS">PETUGAS</option>
                  <option value="BENDAHARA">BENDAHARA</option>
                  <option value="SEKRETARIS">SEKRETARIS</option>
                  <option value="KETUA">KETUA</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPERADMIN">SUPERADMIN</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input type="text" required value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <button type="submit" className="w-full bg-green-900 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Pengguna</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FORMULIR PENGAJUAN PENGELUARAN KAS */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Formulir Pengajuan Pengeluaran Kas</h3>
              <button type="button" onClick={() => setShowAddExpenseModal(false)} aria-label="Tutup" className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddExpenseRequest} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pengajuan</label>
                <input
                  type="date"
                  required
                  value={newExpense.date}
                  onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori Pengeluaran</label>
                <select
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl font-bold bg-white"
                >
                  {(categories.length > 0 ? categories : INITIAL_EXPENSE_CATEGORIES).map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal Pengajuan (Rp)</label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="50000"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl font-mono font-bold text-rose-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tujuan / Keperluan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pembelian Lampu PJU Blok A"
                  value={newExpense.purpose}
                  onChange={(e) => setNewExpense({ ...newExpense, purpose: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan Detail</label>
                <textarea
                  rows={2}
                  placeholder="Rincian kebutuhan pengeluaran..."
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-2.5 rounded-full text-xs shadow-md"
              >
                Kirim Pengajuan Pengeluaran
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT PENGELUARAN KAS (Hanya Bendahara & SuperAdmin) */}
      {showEditExpenseModal && editingExpense && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Edit Pengajuan Pengeluaran Kas</h3>
              <button onClick={() => setShowEditExpenseModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveExpenseEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pengajuan</label>
                <input type="date" required value={editingExpense.requestDate} onChange={(e) => setEditingExpense({ ...editingExpense, requestDate: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                <select value={editingExpense.category} onChange={(e) => setEditingExpense({ ...editingExpense, category: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-bold">
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal (Rp)</label>
                <input type="number" required value={editingExpense.amount} onChange={(e) => setEditingExpense({ ...editingExpense, amount: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono font-bold text-rose-700" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tujuan / Keperluan</label>
                <input type="text" required value={editingExpense.purpose} onChange={(e) => setEditingExpense({ ...editingExpense, purpose: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan Detail</label>
                <textarea rows={2} value={editingExpense.description} onChange={(e) => setEditingExpense({ ...editingExpense, description: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <button type="submit" className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Perubahan Pengeluaran</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL INPUT SETORAN PETUGAS */}
      {showSettlementModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Input Setoran Hasil Penagihan Kas</h3>
              <button onClick={() => setShowSettlementModal(false)} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleRecordSettlement} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Setoran</label>
                <input type="date" required value={newSettlement.date} onChange={(e) => setNewSettlement({ ...newSettlement, date: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Petugas Penagih</label>
                <input type="text" required value={newSettlement.collectorName} onChange={(e) => setNewSettlement({ ...newSettlement, collectorName: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-bold" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Catatan Penagihan (Rp)</label>
                <input type="number" required placeholder="25000" value={newSettlement.totalCollected} onChange={(e) => setNewSettlement({ ...newSettlement, totalCollected: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Uang Fisik Diserahkan ke Bendahara (Rp)</label>
                <input type="number" required placeholder="25000" value={newSettlement.handedAmount} onChange={(e) => setNewSettlement({ ...newSettlement, handedAmount: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan</label>
                <input type="text" placeholder="Setoran tunai" value={newSettlement.notes} onChange={(e) => setNewSettlement({ ...newSettlement, notes: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <button type="submit" className="w-full bg-green-900 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Setoran</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT SETORAN PENAGIH (Hanya Superadmin & Bendahara) */}
      {showEditSettlementModal && editingSettlement && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Edit Setoran Penagih</h3>
              <button onClick={() => { setShowEditSettlementModal(false); setEditingSettlement(null); }} aria-label="Tutup" className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveSettlementEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Setoran</label>
                <input type="date" required value={editingSettlement.date} onChange={(e) => setEditingSettlement({ ...editingSettlement, date: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Petugas Penagih</label>
                <input type="text" required value={editingSettlement.collectorName} onChange={(e) => setEditingSettlement({ ...editingSettlement, collectorName: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-bold" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Catatan Penagihan (Rp)</label>
                <input type="number" required value={editingSettlement.totalCollected} onChange={(e) => setEditingSettlement({ ...editingSettlement, totalCollected: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Uang Fisik Diserahkan ke Bendahara (Rp)</label>
                <input type="number" required value={editingSettlement.handedAmount} onChange={(e) => setEditingSettlement({ ...editingSettlement, handedAmount: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan</label>
                <input type="text" value={editingSettlement.notes || ''} onChange={(e) => setEditingSettlement({ ...editingSettlement, notes: e.target.value })} className="w-full text-xs p-2.5 border rounded-xl" />
              </div>
              <p className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
                Menyimpan perubahan ini menghitung ulang Kas Tunai di Bendahara dari seluruh riwayat setoran.
              </p>
              <button type="submit" className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-2.5 rounded-full text-xs shadow-md">Simpan Perubahan Setoran</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT NOTIFIKASI PENGINGAT (TEXT BERJALAN) */}
      {showAnnouncementModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingAnnouncement ? 'Edit Notifikasi Pengingat' : 'Tambah Notifikasi Pengingat Baru'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAnnouncementModal(false);
                  setEditingAnnouncement(null);
                }}
                aria-label="Tutup"
                className="text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAnnouncement} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Isi Pesan Teks Berjalan (Dashboard)
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Contoh: Mohon segera melunasi iuran bulan ini sebelum tanggal 10..."
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  className="w-full text-xs p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-800"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-2.5 rounded-full text-xs shadow-md"
              >
                {editingAnnouncement ? 'Simpan Perubahan Pengingat' : 'Tampilkan di Dashboard'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL INPUT / EDIT SALDO REKENING BANK (SUPERADMIN & BENDAHARA) */}
      {showBankBalanceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingBankEntry ? 'Edit Saldo Rekening Bank' : 'Input Saldo Rekening Bank'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowBankBalanceModal(false);
                  setEditingBankEntry(null);
                }}
                aria-label="Tutup"
                className="text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBankBalance} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pencatatan</label>
                <input
                  type="date"
                  required
                  value={bankEntryForm.date}
                  onChange={(e) => setBankEntryForm({ ...bankEntryForm, date: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Bank</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bank Mandiri / BRI / BCA"
                  value={bankEntryForm.bankName}
                  onChange={(e) => setBankEntryForm({ ...bankEntryForm, bankName: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Rekening</label>
                <input
                  type="text"
                  required
                  placeholder="123-456-7890"
                  value={bankEntryForm.accountNo}
                  onChange={(e) => setBankEntryForm({ ...bankEntryForm, accountNo: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal Saldo Rekening (Rp)</label>
                <input
                  type="number"
                  required
                  placeholder="500000"
                  value={bankEntryForm.amount}
                  onChange={(e) => setBankEntryForm({ ...bankEntryForm, amount: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl font-mono font-bold text-green-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan / Catatan</label>
                <input
                  type="text"
                  placeholder="Contoh: Saldo rekening kas perumahan per akhir bulan"
                  value={bankEntryForm.notes}
                  onChange={(e) => setBankEntryForm({ ...bankEntryForm, notes: e.target.value })}
                  className="w-full text-xs p-2.5 border rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 font-bold py-2.5 rounded-xl text-xs shadow-md"
              >
                {editingBankEntry ? 'Simpan Perubahan Saldo Bank' : 'Simpan Saldo Rekening Bank'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
