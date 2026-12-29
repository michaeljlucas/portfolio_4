import type { StudySection } from '../../data/projects'

/** The word for a section in the navigation */
export function sectionLabel(section: StudySection) {
  return section.tag ?? section.title
}

/** The section's name in the address and in the HTML: "Ingesting Assets" is ingesting-assets */
export function sectionId(section: StudySection) {
  return sectionLabel(section)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
