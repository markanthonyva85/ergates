import logo from '../assets/ergates-logo.jpg'

export function Logo({ size = 40 }: { size?: number }) {
  return <img src={logo} width={size} height={size} alt="Ergates" className="rounded-xl" />
}
