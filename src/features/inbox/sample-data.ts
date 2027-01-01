import type { Conversation, Message } from "./types"

/** Made-up teammates and customers for the channels that aren't connected yet. */
export const SAMPLE_TEAMMATES = ["Dewi Lestari", "Bima Pratama"]

export const SAVED_REPLIES = [
  "Halo kak, makasih udah chat kami. Ada yang bisa dibantu?",
  "Siap kak, aku cek dulu ya. Nanti aku kabari lagi.",
  "Ini aku kirim daftar harganya ya kak.",
]

export function sampleConversations(now: number, me: string): Conversation[] {
  const ago = (minutes: number) => now - minutes * 60_000
  const chat = (id: string, ...lines: [Message["from"], string, number, string?][]) =>
    lines.map(([from, text, minutes, author], index) => ({
      id: `${id}-${index}`,
      from,
      text,
      at: ago(minutes),
      author,
    }))
  const [, bima] = SAMPLE_TEAMMATES

  return [
    {
      id: "c1",
      channel: "whatsapp",
      status: "open",
      assignee: me,
      unread: 2,
      customer: {
        name: "Rina Wulandari",
        handle: "+62 812 0000 1101",
        company: "Toko Sinar Jaya",
        location: "Bandung",
        tags: ["wholesale"],
      },
      messages: chat(
        "c1",
        ["them", "Halo, paket untuk 10 user harganya berapa ya?", 42],
        ["us", "Halo kak Rina! Untuk 10 user aku siapin penawarannya ya.", 38, me],
        ["them", "Oke. Bisa sekalian diskon kalau bayar tahunan?", 6],
        ["them", "Butuh sebelum Jumat kak", 5],
      ),
    },
    {
      id: "c2",
      channel: "instagram",
      status: "open",
      assignee: null,
      unread: 1,
      customer: {
        name: "Andi Saputra",
        handle: "@andi.kopi",
        location: "Yogyakarta",
        tags: [],
      },
      messages: chat("c2", ["them", "Kak, ini bisa dipakai buat kedai kopi kecil?", 18]),
    },
    {
      id: "c4",
      channel: "messenger",
      status: "open",
      assignee: me,
      unread: 0,
      customer: {
        name: "Hendra Gunawan",
        handle: "Hendra G.",
        company: "CV Maju Bersama",
        location: "Surabaya",
        tags: ["returning"],
      },
      messages: chat(
        "c4",
        ["them", "Boleh minta jadwal demo minggu depan?", 60 * 30],
        ["us", "Boleh pak, Selasa jam 10 bisa?", 60 * 29, me],
      ),
    },
    {
      id: "c5",
      channel: "whatsapp",
      status: "closed",
      assignee: bima,
      unread: 0,
      customer: { name: "Sari Puspita", handle: "+62 813 0000 2202", tags: [] },
      messages: chat(
        "c5",
        ["them", "Invoice-nya udah aku transfer ya", 60 * 50],
        ["us", "Udah masuk kak, makasih banyak!", 60 * 49, bima],
      ),
    },
  ]
}
