import { BadgeCheck, Leaf, Sparkles, Users } from 'lucide-react'

const ICONS = { 'badge-check': BadgeCheck, leaf: Leaf, users: Users }

export default function Features({ features = [] }) {
  return (
    <section className="bg-sand">
      <div className="container-page grid grid-cols-1 gap-4 py-14 sm:gap-6 sm:py-20 md:grid-cols-3 lg:gap-8">
        {features.map((f) => {
          const Icon = ICONS[f.icon] ?? Sparkles
          return (
            <div key={f.title} className="flex gap-4 rounded-2xl bg-white p-5 shadow-sm sm:p-6 md:block lg:p-8">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700 sm:size-12">
                <Icon className="size-5 sm:size-6" />
              </span>
              <div>
                <h3 className="text-lg font-medium sm:text-xl md:mt-6">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 sm:text-base md:mt-3">{f.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
