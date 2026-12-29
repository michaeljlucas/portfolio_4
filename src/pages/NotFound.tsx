import { ButtonLink } from '../components/ButtonLink'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFound() {
  usePageTitle('Page not found')

  return (
    <>
      <h1>Page not found</h1>
      <ButtonLink to="/">All projects</ButtonLink>
    </>
  )
}
