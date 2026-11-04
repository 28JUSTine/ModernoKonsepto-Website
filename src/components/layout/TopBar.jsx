import { useSite } from '../../context/SiteContext'
import SocialIcons from '../SocialIcons'

export default function TopBar() {
  const { site } = useSite()

  return (
    <div className="bg-ink text-white">
      <div className="container-page flex min-h-10 items-center gap-6 py-2 text-xs sm:text-sm">
        <SocialIcons socials={site?.socials} className="hidden sm:flex" />
        <p className="flex-1 text-center tracking-wide sm:flex-none sm:truncate sm:text-left">{site?.announcement ?? site?.tagline}</p>
        {site?.email && (
          <a href={`mailto:${site.email}`} className="ml-auto hidden text-white/80 hover:text-white md:block">
            {site.email}
          </a>
        )}
      </div>
    </div>
  )
}
