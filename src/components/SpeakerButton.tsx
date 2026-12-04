import { speak } from '../lib/speech'
import { SpeakerIcon } from './Icons'

export default function SpeakerButton({
  text,
  size = 'lg',
}: {
  text: string
  size?: 'sm' | 'lg'
}) {
  const dims =
    size === 'lg' ? 'h-24 w-24' : 'h-11 w-11'
  const icon = size === 'lg' ? 'h-10 w-10' : 'h-5 w-5'
  return (
    <button
      type="button"
      onClick={() => speak(text)}
      aria-label="Play audio"
      className={`flex ${dims} items-center justify-center rounded-3xl bg-sky-500 text-white shadow-[0_4px_0_#075985] transition-transform duration-75 active:translate-y-[3px]`}
    >
      <SpeakerIcon className={icon} />
    </button>
  )
}
