import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  CheckCircle2,
  Globe,
  Inbox,
  LockKeyhole,
  Send,
  X,
} from "lucide-react";
import { demo, readFeedback, sendFeedback } from "./api";
import { format } from "./utils";
import { Receipt, CheckReply, ReplyEditor } from "./FeedbackReply";
import "./feedback.css";
import { EmailOffer, EmailVerification } from "./FeedbackEmail";

const topics = [
  ["website", "Website", Globe],
  ["event", "Acara", CalendarDays],
];

export default function Feedback({ events, admin, token }) {
  const [topic, setTopic] = useState("website");
  const [event, setEvent] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const fields = new FormData(e.currentTarget);
    const payload = {
      topic,
      name: fields.get("name").trim(),
      message: message.trim(),
    };
    if (!payload.message) return setError("Tuliskan kritik atau saran Anda.");
    if (topic === "event") {
      if (event === "_other") {
        payload.event_title = fields.get("title").trim();
        if (!payload.event_title) return setError("Tuliskan nama acara.");
      } else payload.event_slug = event;
    }
    setBusy(true);
    setError("");
    try {
      setReceipt(await sendFeedback(payload));
      setMessage("");
      setEvent("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="feedback"
      id="kritik-saran"
      aria-labelledby="feedback-title"
    >
      <div className="wrap feedback-layout">
        <EmailVerification />
        <div className="feedback-intro">
          <p className="eyebrow">Suara pengunjung</p>
          <h2 id="feedback-title">Kritik dan Saran</h2>
          <p>
            Apa yang bisa kami perbaiki dari website atau kegiatan di Vihara
            Samantabhadra?
          </p>
          <small>
            <LockKeyhole size={16} />
            {demo
              ? "Demo offline. Masukan akan hilang saat halaman dimuat ulang."
              : "Hanya pengurus yang dapat membaca masukan Anda."}
          </small>
          <div className="feedback-tools">
            <CheckReply initialCode={receipt?.code} />
            {admin && <FeedbackInbox token={token} />}
          </div>
        </div>
        {receipt ? (
          <div className="feedback-done" role="status">
            <CheckCircle2 size={36} />
            <h3>Terima kasih atas masukan Anda.</h3>
            <p>
              {demo
                ? "Simulasi berhasil. Pesan ini tidak dikirim ke pengurus."
                : "Pesan Anda sudah diterima oleh pengurus."}
            </p>
            {receipt.code && <Receipt code={receipt.code} />}
            <EmailOffer setup={receipt.email_setup} />
            <button className="link" onClick={() => setReceipt(null)}>
              Kirim masukan lain
            </button>
          </div>
        ) : (
          <form onSubmit={submit} onChange={() => setError("")}>
            <fieldset disabled={busy}>
              <div className="feedback-row">
                <fieldset className="feedback-topics">
                  <legend>Topik masukan</legend>
                  <div>
                    {topics.map(([id, label, Icon]) => (
                      <label key={id}>
                        <input
                          type="radio"
                          name="topic"
                          value={id}
                          checked={topic === id}
                          onChange={() => setTopic(id)}
                        />
                        <Icon size={17} />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label>
                  Nama <span>(opsional)</span>
                  <input
                    name="name"
                    placeholder="Nama Anda"
                    autoComplete="name"
                    maxLength={80}
                  />
                </label>
              </div>
              {topic === "event" && (
                <>
                  <label>
                    Acara yang diikuti
                    <select
                      required
                      value={event}
                      onChange={(e) => setEvent(e.target.value)}
                    >
                      <option value="" disabled>
                        Pilih acara
                      </option>
                      {events.map((item) => (
                        <option key={item.slug} value={item.slug}>
                          {item.title}
                          {item.uposatha ? "" : " · " + format(item.date)}
                        </option>
                      ))}
                      <option value="_other">Acara lainnya</option>
                    </select>
                  </label>
                  {event === "_other" && (
                    <label>
                      Nama acara
                      <input
                        required
                        name="title"
                        maxLength={255}
                        placeholder="Tuliskan nama acara"
                      />
                    </label>
                  )}
                </>
              )}
              <label>
                Pesan Anda
                <span className="feedback-count">{message.length} / 2000</span>
                <textarea
                  name="message"
                  rows={4}
                  maxLength={2000}
                  required
                  placeholder="Tuliskan kritik atau saran Anda di sini…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <button className="button" type="submit">
                {busy ? "Mengirim…" : "Kirim masukan"} <Send size={17} />
              </button>
            </fieldset>
          </form>
        )}
      </div>
    </section>
  );
}

export function FeedbackInbox({ token }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="link inbox-toggle"
        onClick={() => setOpen(true)}
      >
        <Inbox size={19} />
        Lihat masukan
      </button>
      {open &&
        createPortal(
          <InboxDialog token={token} close={() => setOpen(false)} />,
          document.body,
        )}
    </>
  );
}

function InboxDialog({ token, close }) {
  const dialog = useRef(null);
  const [filter, setFilter] = useState({ topic: "", page: 1, pending: false });
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  useEffect(() => {
    let active = true;
    setError("");
    setResult(null);
    readFeedback(token, filter.topic, filter.page, filter.pending)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [token, filter]);
  function onAnswered(id, answer) {
    if (filter.pending) {
      setNotice(
        "Balasan tersimpan. Pengunjung dapat membacanya dengan kode pribadi.",
      );
      setFilter({
        ...filter,
        page:
          result.items.length === 1
            ? Math.max(1, filter.page - 1)
            : filter.page,
      });
    } else {
      setResult(
        (current) =>
          current && {
            ...current,
            items: current.items.map((item) =>
              item.id === id ? { ...item, ...answer } : item,
            ),
          },
      );
    }
  }
  function changeFilter(values) {
    setNotice("");
    setFilter({ ...filter, ...values });
  }
  return (
    <dialog
      className="feedback-inbox"
      ref={dialog}
      onClose={close}
      aria-labelledby="inbox-title"
    >
      <div className="inbox-head">
        <h2 id="inbox-title">Masukan pengunjung</h2>
        <button
          className="round"
          aria-label="Tutup masukan"
          onClick={() => dialog.current.close()}
        >
          <X size={18} />
        </button>
      </div>
      <div className="inbox-filter">
        {[["", "Semua"], ...topics].map(([id, label]) => (
          <button
            key={id}
            aria-pressed={filter.topic === id}
            onClick={() => changeFilter({ topic: id, page: 1 })}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="pending-filter">
        <input
          type="checkbox"
          checked={filter.pending}
          onChange={(event) =>
            changeFilter({ pending: event.target.checked, page: 1 })
          }
        />
        Hanya yang belum dibalas
      </label>
      {notice && (
        <p role="status" className="inbox-notice">
          {notice}
        </p>
      )}
      {error ? (
        <p role="alert">
          {error}{" "}
          <button className="link" onClick={() => setFilter({ ...filter })}>
            Coba lagi
          </button>
        </p>
      ) : !result ? (
        <p role="status">Memuat masukan…</p>
      ) : !result.total ? (
        <p role="status">
          {filter.pending
            ? "Tidak ada masukan yang menunggu balasan."
            : "Belum ada masukan."}
        </p>
      ) : (
        <>
          <p role="status">{result.total} masukan · Terbaru lebih dahulu</p>
          {result.items.map((item) => (
            <article key={item.id}>
              <strong>
                {item.topic === "event"
                  ? "Acara · " + item.event_title
                  : "Website"}
              </strong>
              <p>{item.message}</p>
              <small>
                {item.name || "Anonim"} · {format(item.created_at.slice(0, 10))}
                , {item.created_at.slice(11, 16)} WIB
              </small>
              <ReplyEditor token={token} item={item} onAnswered={onAnswered} />
            </article>
          ))}
          {result.last_page > 1 && (
            <div className="inbox-pages">
              <button
                className="link"
                disabled={result.page === 1}
                onClick={() => changeFilter({ page: result.page - 1 })}
              >
                Sebelumnya
              </button>
              <span>
                {result.page} / {result.last_page}
              </span>
              <button
                className="link"
                disabled={result.page === result.last_page}
                onClick={() => changeFilter({ page: result.page + 1 })}
              >
                Berikutnya
              </button>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}