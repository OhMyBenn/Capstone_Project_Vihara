@extends('mail.layout')
@section('title', 'Verifikasi alamat email')
@section('content')
    <p>Jika Anda baru saja mengirim masukan dan ingin menerima balasan pengurus, buka tautan berikut lalu pilih
        <b>Verifikasi email saya</b> di website.</p>
    <p><a href="{{ $link }}"
            style="background:#a23821;color:white;text-decoration:none;border-radius:24px;display:inline-block;padding:10px 22px">Buka
            halaman verifikasi</a></p>
    <p>Tautan ini berlaku 30 menit dan hanya dapat digunakan sekali. Jangan membagikannya kepada orang lain.</p>
    <p>Jika Anda tidak mengajukan permintaan ini, abaikan email ini. Balasan tidak akan dikirim tanpa konfirmasi Anda.</p>
@endsection
