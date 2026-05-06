import { 
  Inter, 
  JetBrains_Mono, 
  Cabin, 
  Comfortaa, 
  Nunito, 
  Oxanium, 
  Roboto, 
  Tilt_Neon, 
  Ubuntu,
  Milonga,
  Jost
} from 'next/font/google'

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const cabin = Cabin({
  subsets: ['latin'],
  variable: '--font-cabin',
  display: 'swap',
})

export const comfortaa = Comfortaa({
  subsets: ['latin'],
  variable: '--font-comfortaa',
  display: 'swap',
})

export const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
})

export const oxanium = Oxanium({
  subsets: ['latin'],
  variable: '--font-oxanium',
  display: 'swap',
})

export const roboto = Roboto({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-roboto',
  display: 'swap',
})

export const tiltNeon = Tilt_Neon({
  subsets: ['latin'],
  variable: '--font-tilt-neon',
  display: 'swap',
})

export const ubuntu = Ubuntu({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-ubuntu',
  display: 'swap',
})

export const milonga = Milonga({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-milonga',
  display: 'swap',
})

export const jost = Jost({
  subsets: ['latin'],
  variable: '--font-jost',
  display: 'swap',
})

export const fontVariables = [
  inter.variable,
  jetbrainsMono.variable,
  cabin.variable,
  comfortaa.variable,
  nunito.variable,
  oxanium.variable,
  roboto.variable,
  tiltNeon.variable,
  ubuntu.variable,
  milonga.variable,
  jost.variable,
].join(' ')

