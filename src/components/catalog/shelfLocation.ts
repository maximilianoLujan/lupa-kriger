import type { AlternativeArticle, Warehouse } from '../../types/article'

/**
 * Ubicación en la estantería que se muestra de un artículo: la de su ficha en el ERP. Si no tiene (o la API todavía
 * no la manda), la de cada sucursal en el orden de las columnas de stock: con una sola sucursal va sola ("A-03-12");
 * con varias, cada una con el nombre corto de su sucursal ("GUA A-03-12 · DEP B-01").
 */
export function shelfLocation(
  article: Pick<AlternativeArticle, 'generalLocation' | 'locations'>,
  warehouses: Warehouse[],
): string {
  const general = article.generalLocation?.trim()
  if (general) return general
  return warehouses
    .flatMap((w) => {
      const location = article.locations?.[w.code]?.trim()
      if (!location) return []
      return [warehouses.length > 1 ? `${w.shortName} ${location}` : location]
    })
    .join(' · ')
}
