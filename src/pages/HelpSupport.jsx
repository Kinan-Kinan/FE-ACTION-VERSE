import { useMemo, useState } from 'react'
import { Minus, Plus, Search } from 'lucide-react'
import { EmptyState, Input } from '../components/index.js'

const FAQS = [
  {
    id: 'faq-1',
    question: 'How do I return item?',
    answer:
      'Contact our support team with your order number and a photo of the item. We will guide you through the return process.',
  },
  {
    id: 'faq-2',
    question: 'Where is my order?',
    answer:
      'Open Order History and choose View Details to check the latest status.',
  },
  {
    id: 'faq-3',
    question: 'What is the difference between Standard and Deluxe edition?',
    answer:
      'Deluxe edition includes additional interchangeable sculpts, translucent effect parts, or upgraded diorama display bases.',
  },
  {
    id: 'faq-4',
    question: 'Are all ActionVerse figures 3D printed?',
    answer:
      'Yes. Every figure is printed using high-resolution photopolymer resin and hand-finished by local creators before safe packaging.',
  },
]

/**
 * Halaman Help & Support — mengikuti 16 Help & support (112940.png)
 * FAQ statis dengan pencarian + accordion + tautan WhatsApp & Email Support.
 */
export default function HelpSupport({ standalone = false }) {
  const [query, setQuery] = useState('')
  const [openIds, setOpenIds] = useState(['faq-1', 'faq-2'])

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return FAQS
    return FAQS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q),
    )
  }, [query])

  const toggleFaq = (id) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const content = (
    <div className="space-y-5">
      <div>
        <h1 className="text-h1 font-bold text-ink-base">Help &amp; Support</h1>
        <p className="mt-1 text-body-sm text-ink-muted">How can we help you?</p>
      </div>

      <Input
        variant="search"
        placeholder="Search FAQ..."
        leftIcon={Search}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {filteredFaqs.length === 0 ? (
        <EmptyState
          icon={Search}
          title="FAQ tidak ditemukan"
          description="Coba kata kunci lain atau hubungi tim kami melalui WhatsApp atau Email."
          actionLabel="Reset Pencarian"
          onAction={() => setQuery('')}
        />
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = openIds.includes(faq.id)
            return (
              <div
                key={faq.id}
                className="rounded-av-lg border border-surface-border-soft bg-surface-white shadow-av-card"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleFaq(faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-surface-soft/60 rounded-av-lg"
                >
                  <span className="text-body-sm font-bold text-ink-base">
                    {faq.question}
                  </span>
                  <span className="shrink-0 text-ink-muted">
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>
                {isOpen && (
                  <p className="px-5 pb-5 text-body-sm text-ink-muted">
                    {faq.answer}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Contact card */}
      <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
        <h2 className="text-h3 font-bold text-ink-base">Need more help?</h2>
        <p className="mt-1 text-body-sm text-ink-muted">
          Tim ACTIONVERSE siap membantu koleksimu.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href="https://wa.me/6281234567890?text=Halo%20Admin%20ActionVerse%2C%20saya%20butuh%20bantuan."
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-av-sm bg-brand-gradient px-6 py-2.5 text-body-sm font-semibold text-white shadow-av-button transition hover:bg-brand-gradient-hover focus-visible:outline-none focus-visible:shadow-av-focus"
          >
            WhatsApp
          </a>
          <a
            href="mailto:support@actionverse.id?subject=Bantuan%20ActionVerse"
            className="inline-flex items-center justify-center rounded-av-sm border border-surface-border bg-surface-white px-6 py-2.5 text-body-sm font-semibold text-brand-rose-outline transition hover:border-brand-pink hover:bg-surface-soft focus-visible:outline-none focus-visible:shadow-av-focus"
          >
            Email Support
          </a>
        </div>
      </section>
    </div>
  )

  if (!standalone) return content

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-section-y">
      {content}
    </div>
  )
}
