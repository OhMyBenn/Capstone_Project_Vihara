@extends('mail.layout')
@section('title', 'Balasan atas kritik dan saran Anda')
@section('content')
    <p>Terima kasih telah menyampaikan masukan kepada Vihara Samantabhadra Palembang.</p>
    <strong>Masukan Anda</strong>
    <p style="overflow-wrap:anywhere;color:#634f41">{!! nl2br(e($feedbackText)) !!}</p>
    <div style="padding:16px;border-left:3px solid #66896d;background:#eff4ed;overflow-wrap:anywhere">
        <strong style="color:#34593d">Balasan pengurus</strong><br>
        {!! nl2br(e($answer)) !!}
    </div>
    <p>Sabbe satta bhavantu sukhitatta</p>
    <p>Semoga semua makhluk hidup berbahagia.</p>
    <p>🙏🙏🙏</p>
@endsection
