'use client'

import { useLocaleRouter } from '@/components/locale/LocaleLink'
import { useT } from '@/content/messages/useT'
import { useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'

import { SlidePlayer } from '@/components/player/SlidePlayer'
import { SoundButton } from '@/components/player/SoundButton'
import { MajorImage } from '@/components/tarot/CardImage'
import { ensureAudioContext } from '@/lib/audio/audioContext'
import { getColor, textColorFor, type ColorPaletteId } from '@/lib/colors'
import { useToneOnIdx } from '@/lib/hooks/useToneOnIdx'
import { useColorPalette } from '@/lib/stores/colorPalette'

// One planet's slide data, prepared by the server page (planet +
// tarot-card join done there so the datasets stay out of the bundle).
// Healing meditation only covers the 7 classical planets — the modern
// triples (Uranus/Neptune/Pluto) have no chakra attribution.
export interface PlanetSlideData {
  label: string
  chakra?: string
  glyph: string
  note?: string
  color?: string
  cardNum?: number
  cardSlug?: string
  cardName?: string
  isSetup: false
}

// THE EXERCISE FROM THE START (no ?idx): the instructions, then two
// slides a planet — its Key alone, centred on its colour, for as long as
// the reader likes, then IAO to intone. Each plays the planet's tone.
//
// There was a timed minute here with a breathing circle (four 16-second
// box breaths, then IAO on its own): it was taken out on 15 December
// 2026, so as not to set anyone's breath to a pattern. The reader moves
// on when they are ready, with a click or a tap.
//
// A ROW'S LINK (?idx=N, from /healing/planets) opens at that planet's IAO,
// one slide a planet, with no tone until asked for.
type Step = 'card' | 'iao'

function buildSlides(
  planetData: ReadonlyArray<PlanetSlideData>,
  theme: ColorPaletteId,
  guided: boolean,
  iaoLabel: (planet: string) => string,
) {
  const expanded = planetData.flatMap((p) => {
    const planet = {
      ...p,
      bgColor: getColor(p.color, theme),
      textColor: textColorFor(p.color),
    }
    return guided
      ? [
          { ...planet, step: 'card' as Step },
          { ...planet, step: 'iao' as Step, label: iaoLabel(p.label) },
        ]
      : [{ ...planet, step: 'iao' as Step }]
  })
  if (!guided) return expanded
  const setup = {
    isSetup: true as const,
    step: undefined,
    label: null,
    chakra: null,
    glyph: null,
    note: undefined,
    color: undefined,
    cardNum: undefined,
    cardSlug: undefined,
    cardName: undefined,
    bgColor: undefined,
    textColor: undefined,
  }
  return [setup, ...expanded]
}

export function PlanetsPlayClient({
  planets,
}: {
  planets: ReadonlyArray<PlanetSlideData>
}) {
  const { t } = useT()
  const router = useLocaleRouter()
  const searchParams = useSearchParams()
  const idxParam = Number(searchParams.get('idx') ?? '0')
  const guided = idxParam === 0
  const { colorPalette: theme } = useColorPalette()
  const slides = useMemo(
    () => buildSlides(planets, theme, guided, (planet) => `${planet} · IAO`),
    [planets, theme, guided],
  )
  const [idx, setIdx] = useState(guided ? 0 : Math.max(0, idxParam - 1))
  const current = slides[idx]

  function handleIdxChange(newIdx: number) {
    ensureAudioContext()
    setIdx(newIdx)
  }

  const { playCurrent } = useToneOnIdx({
    note: current?.note,
    idx,
    autoplay: guided && !current?.isSetup,
  })

  const card = (
    slide: (typeof slides)[number],
    className: string,
  ): React.ReactNode =>
    slide.cardSlug && slide.cardName && slide.cardNum != null ? (
      <MajorImage
        card={{ num: slide.cardNum, slug: slide.cardSlug }}
        alt={slide.cardName}
        className={className}
      />
    ) : null

  return (
    <SlidePlayer
      title={t('player.healing.planetsTitle')}
      slides={slides}
      idx={idx}
      onIdxChange={handleIdxChange}
      onClose={() => router.push('/healing/planets')}
      extraHeaderItem={
        current?.note ? <SoundButton onClick={playCurrent} /> : null
      }
      // The Key alone, centred: no split, nothing beside it.
      renderFull={(slide) =>
        slide.step === 'card'
          ? card(
              slide,
              'max-h-[60svh] max-w-full object-contain md:max-h-[65vh] md:max-w-[320px]',
            )
          : null
      }
      renderLeft={(slide) => {
        if (slide.isSetup) {
          return (
            <div className="max-w-md space-y-3">
              <div className="text-xl leading-relaxed md:text-2xl">
                {t('player.healing.setup')}
              </div>
              <div className="pt-2 text-sm italic opacity-60">
                <span className="pointer-coarse:hidden">
                  {t('player.common.clickToContinue')}
                </span>
                <span className="hidden pointer-coarse:inline">
                  {t('player.common.tapToContinue')}
                </span>
              </div>
            </div>
          )
        }
        return card(
          slide,
          'max-h-[33svh] max-w-full object-contain md:max-h-[50vh] md:max-w-[280px]',
        )
      }}
      renderRight={(slide) => {
        if (slide.isSetup) return null
        return (
          <div className="text-center">
            <div className="font-serif text-[min(10vh,28vw)] leading-none font-semibold md:text-[min(20vh,40vw)]">
              IAO
            </div>
            {slide.chakra && (
              <>
                <div className="mt-4 text-lg font-medium md:text-xl">
                  {slide.chakra}
                </div>
                <div className="mt-6 text-sm italic opacity-70 md:text-base">
                  {guided ? (
                    <>
                      <span className="pointer-coarse:hidden">
                        {t('player.healing.intoneThenClick')}
                      </span>
                      <span className="hidden pointer-coarse:inline">
                        {t('player.healing.intoneThenTap')}
                      </span>
                    </>
                  ) : (
                    t('player.healing.intone')
                  )}
                </div>
              </>
            )}
          </div>
        )
      }}
    />
  )
}
