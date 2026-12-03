import logoImage from './assets/lexai-logo.png'

export default function BrandLogo({ className = '' }) {
  return (
    <span className={`brand-logo-crop ${className}`}>
      <img src={logoImage} alt="LexAI" />
    </span>
  )
}
