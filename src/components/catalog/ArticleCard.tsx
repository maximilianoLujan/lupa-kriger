import type { CompatibleModel, ProductBox, Warehouse } from '../../types/article'
import { boxTitle } from '../../utils/boxTitle'
import { yearRange } from '../../utils/yearRange'
import { AlternativeRow } from './AlternativeRow'
import { ArticleCode } from './ArticleCode'
import { ArticlePhoto } from './ArticlePhoto'
import { CARD_GRID } from './columns'
import { Highlight } from './Highlight'

interface ArticleCardProps {
  box: ProductBox
  warehouses: Warehouse[]
  query: string
  /** Abre la ficha de un artículo (doble clic en su código). */
  onOpenDetail?: (code: string) => void
}

function groupByBrand(models: CompatibleModel[]) {
  const map = new Map<string, CompatibleModel[]>()
  for (const m of models) {
    const list = map.get(m.brandName) ?? []
    list.push(m)
    map.set(m.brandName, list)
  }
  return [...map.entries()]
}

/**
 * Cajita del listado: foto (carrusel si el artículo tiene varias), código y descripción (sin las líneas de detalle), modelos compatibles y equivalentes.
 * En mobile se apila; en desktop es una fila con columnas, como lupa-web. Con doble clic en un código (el de la
 * cajita o el de un equivalente) se abre la ficha de ese artículo.
 */
export function ArticleCard({ box, warehouses, query, onOpenDetail }: ArticleCardProps) {
  const title = boxTitle(box)
  const brands = groupByBrand(box.compatibleModels)

  return (
    <article className={`rounded-2xl bg-white p-3 shadow-sm ring-1 ring-line sm:p-4 ${CARD_GRID}`}>
      {/* Foto + descripción (en mobile van juntas en una fila) */}
      <div className="flex gap-3 lg:contents">
        <ArticlePhoto
          src={box.photoThumbUrl ?? box.photoUrl}
          fullSrc={box.photoUrl}
          photos={box.photos}
          alt={title}
          className="h-20 w-20 shrink-0 lg:h-28 lg:w-28"
        />

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold tracking-wide text-ink-soft tabular-nums">
            Cód.{' '}
            <ArticleCode code={box.articleCode} onOpen={onOpenDetail}>
              <Highlight text={box.articleCode} query={query} />
            </ArticleCode>
          </p>
          <h3 className="text-sm leading-snug font-bold text-ink">
            <Highlight text={title} query={query} />
          </h3>
        </div>
      </div>

      {/* Modelos compatibles */}
      {brands.length > 0 && (
        <div className="mt-3 text-xs lg:mt-0">
          <p className="mb-1 font-semibold tracking-wide text-ink-soft uppercase lg:hidden">Modelos</p>
          <ul className="space-y-1">
            {brands.map(([brand, models]) => (
              <li key={brand}>
                <span className="font-bold text-ink">
                  <Highlight text={brand} query={query} />
                </span>{' '}
                {models.map((m, i) => {
                  const years = yearRange(m)
                  return (
                    <span key={m.model}>
                      {i > 0 && <span className="text-line"> · </span>}
                      <span className="font-medium text-ink">
                        <Highlight text={m.model} query={query} />
                      </span>
                      {years && <span className="ml-1 text-ink-soft">{years}</span>}
                    </span>
                  )
                })}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Equivalentes: siempre en la cuarta columna, aunque no haya modelos. */}
      <ul className="mt-3 divide-y divide-line border-t border-line lg:col-start-4 lg:mt-0 lg:border-t-0">
        {box.alternatives.map((a) => (
          <AlternativeRow
            key={a.articleCode}
            article={a}
            warehouses={warehouses}
            query={query}
            onOpenDetail={onOpenDetail}
          />
        ))}
      </ul>
    </article>
  )
}
