import CandidateNavbar from '@/component/CandidateNavbar'

export default function CandidateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <CandidateNavbar />
      {children}
    </>
  )
}