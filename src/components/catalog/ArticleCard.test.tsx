import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import logo from '../../assets/logo.jpg'
import type { ProductBox, Warehouse } from '../../types/article'
import { yearRange } from '../../utils/yearRange'
import { renderWithProviders as render } from '../../test/render'
import { ArticleCard } from './ArticleCard'

const warehouses: Warehouse[] = [
  { code: 'GUA', shortName: 'GUA', name: 'Guatraché' },
  { code: 'DEP', shortName: 'DEP', name: 'Depósito' },
]

const box: ProductBox = {
  articleCode: '1',
  description: 'PASTILLA DE FRENO',
  details: ['PASTILLA DE FRENO', 'JUEGO X4'],
  compatibleModels: [
    { brandName: 'VOLKSWAGEN', model: 'GOL', since: '2008', until: '2023' },
    { brandName: 'VOLKSWAGEN', model: 'FOX', since: '2004' },
    { brandName: 'FIAT', model: 'UNO', until: '2010' },
  ],
  alternatives: [
    { articleCode: '1-1', particularCode: 'FR-1024', description: 'PASTILLA DE FRENO FR-1024', brandCode: 'FRR', brandName: 'FRIC-ROT', priceList: 28900, stock: { GUA: 12, DEP: 0 } },
    { articleCode: '1-2', particularCode: 'N-1037', description: 'Cobreq', brandCode: 'COB', brandName: 'COBREQ', priceList: 22100, stock: { GUA: 0 }, isOutlet: true },
  ],
}

describe('ArticleCard', () => {
  it('muestra código y descripción, sin las líneas de detalle', () => {
    render(<ArticleCard box={box} warehouses={warehouses} query="" />)
    expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === 'Cód. 1')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'PASTILLA DE FRENO' })).toBeInTheDocument()
    expect(screen.queryByText('JUEGO X4')).not.toBeInTheDocument()
  })

  it('resalta el código del artículo cuando se busca por código', () => {
    render(<ArticleCard box={{ ...box, articleCode: '10001' }} warehouses={warehouses} query="10001" />)
    const marks = screen.getAllByText((_, el) => el?.tagName === 'MARK').map((m) => m.textContent)
    expect(marks).toContain('10001')
  })

  it('agrupa modelos por marca y muestra años', () => {
    render(<ArticleCard box={box} warehouses={warehouses} query="" />)
    expect(screen.getByText('VOLKSWAGEN')).toBeInTheDocument()
    expect(screen.getByText('GOL')).toBeInTheDocument()
    expect(screen.getByText('2008/2023')).toBeInTheDocument()
    expect(screen.getByText('desde 2004')).toBeInTheDocument()
    expect(screen.getByText('hasta 2010')).toBeInTheDocument()
  })

  it('lista los equivalentes con marca, código, precio y stock por sucursal', () => {
    render(<ArticleCard box={box} warehouses={warehouses} query="" />)
    const rows = screen.getAllByRole('listitem').filter((li) => within(li).queryByText(/\$/))
    expect(rows).toHaveLength(2)

    const first = rows[0]
    expect(within(first).getByText('FRIC-ROT')).toBeInTheDocument()
    expect(within(first).getByText('FR-1024')).toBeInTheDocument()
    expect(within(first).getByText('$ 28.900')).toBeInTheDocument()
    expect(within(first).getByRole('img', { name: 'GUA: 12 en stock' })).toBeInTheDocument()
    expect(within(first).getByRole('img', { name: 'DEP: sin stock' })).toBeInTheDocument()
  })

  it('una sucursal sin dato se muestra sin stock', () => {
    render(<ArticleCard box={box} warehouses={warehouses} query="" />)
    const outletRow = screen.getByText('COBREQ').closest('li')!
    expect(within(outletRow).getByRole('img', { name: 'DEP: sin stock' })).toBeInTheDocument()
  })

  it('muestra la ubicación en la estantería de cada equivalente, por sucursal', () => {
    const [fricRot, cobreq] = box.alternatives
    render(
      <ArticleCard
        box={{ ...box, alternatives: [{ ...fricRot, locations: { GUA: 'A-03-12', DEP: 'Estante 4' } }, cobreq] }}
        warehouses={warehouses}
        query=""
      />,
    )
    const located = screen.getByText('FRIC-ROT').closest('li')!
    expect(within(located).getByTitle('Ubicación: GUA A-03-12 · DEP Estante 4')).toHaveTextContent(
      'Ubic. GUA A-03-12 · DEP Estante 4',
    )
    // Sin ubicación (o sin permiso para verla) la fila queda como siempre.
    const plain = screen.getByText('COBREQ').closest('li')!
    expect(within(plain).queryByText('Ubic.')).not.toBeInTheDocument()
  })

  it('con una sola sucursal la ubicación va sin el nombre de la sucursal', () => {
    const [fricRot] = box.alternatives
    render(
      <ArticleCard
        box={{ ...box, alternatives: [{ ...fricRot, locations: { GUA: 'A-03-12', OTRA: 'Z-9' } }] }}
        warehouses={[warehouses[0]]}
        query=""
      />,
    )
    expect(screen.getByTitle('Ubicación: A-03-12')).toHaveTextContent('Ubic. A-03-12')
  })

  it('si el artículo tiene ubicación en su ficha, se muestra esa y no la de cada sucursal', () => {
    const [fricRot] = box.alternatives
    render(
      <ArticleCard
        box={{
          ...box,
          alternatives: [{ ...fricRot, generalLocation: 'D39/C01', locations: { GUA: 'D86 PISO', DEP: 'D86 PISO' } }],
        }}
        warehouses={warehouses}
        query=""
      />,
    )
    expect(screen.getByTitle('Ubicación: D39/C01')).toHaveTextContent('Ubic. D39/C01')
  })

  it('muestra el punto de pedido de cada equivalente que lo tiene', () => {
    const [fricRot, cobreq] = box.alternatives
    render(
      <ArticleCard
        box={{ ...box, alternatives: [{ ...fricRot, reorderPoint: 6 }, { ...cobreq, reorderPoint: 0 }] }}
        warehouses={warehouses}
        query=""
      />,
    )
    const withPoint = screen.getByText('FRIC-ROT').closest('li')!
    expect(within(withPoint).getByTitle('Punto de pedido: 6')).toHaveTextContent('Pto. pedido 6')
    // Sin punto de pedido cargado (0) o sin permiso para verlo, la fila queda como siempre.
    const plain = screen.getByText('COBREQ').closest('li')!
    expect(within(plain).queryByText('Pto. pedido')).not.toBeInTheDocument()
  })

  it('marca los artículos outlet', () => {
    render(<ArticleCard box={box} warehouses={warehouses} query="" />)
    expect(screen.getByText('Outlet')).toBeInTheDocument()
  })

  it('resalta la query en descripción, modelos y marcas', () => {
    render(<ArticleCard box={box} warehouses={warehouses} query="freno gol cobreq" />)
    const marks = screen.getAllByText((_, el) => el?.tagName === 'MARK').map((m) => m.textContent)
    expect(marks).toEqual(expect.arrayContaining(['FRENO', 'GOL', 'COBREQ']))
  })

  it('muestra la foto cuando hay URL y el logo cuando no', () => {
    const { rerender } = render(<ArticleCard box={box} warehouses={warehouses} query="" />)
    expect(screen.getByRole('img', { name: 'PASTILLA DE FRENO' })).toHaveAttribute('src', logo)

    rerender(<ArticleCard box={{ ...box, photoUrl: '/foto.jpg' }} warehouses={warehouses} query="" />)
    expect(screen.getByRole('img', { name: 'PASTILLA DE FRENO' })).toHaveAttribute('src', '/foto.jpg')
  })

  it('la card usa la miniatura y el visor abre la foto completa', async () => {
    const user = userEvent.setup()
    render(
      <ArticleCard
        box={{ ...box, photoUrl: '/grande.jpg', photoThumbUrl: '/thumb.jpg' }}
        warehouses={warehouses}
        query=""
      />,
    )
    expect(screen.getByRole('img', { name: 'PASTILLA DE FRENO' })).toHaveAttribute('src', '/thumb.jpg')

    await user.click(screen.getByRole('button', { name: /ver foto de pastilla de freno en grande/i }))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('img', { name: 'PASTILLA DE FRENO' })).toHaveAttribute('src', '/grande.jpg')
  })

  it('con varias fotos la card muestra el carrusel y el visor abre la que se está viendo', async () => {
    const user = userEvent.setup()
    const photos = [1, 2, 3].map((n) => ({ url: `/grande-${n}.jpg`, thumbUrl: `/thumb-${n}.jpg` }))
    render(
      <ArticleCard
        box={{ ...box, photoUrl: '/grande-1.jpg', photoThumbUrl: '/thumb-1.jpg', photos }}
        warehouses={warehouses}
        query=""
      />,
    )
    const carousel = screen.getByRole('group', { name: /fotos de pastilla de freno/i })
    expect(within(carousel).getByRole('img', { name: 'PASTILLA DE FRENO' })).toHaveAttribute('src', '/thumb-1.jpg')
    expect(within(carousel).getByText('1 / 3')).toBeInTheDocument()

    await user.click(within(carousel).getByRole('button', { name: 'Foto siguiente' }))
    expect(within(carousel).getByRole('img', { name: 'PASTILLA DE FRENO' })).toHaveAttribute('src', '/thumb-2.jpg')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(within(carousel).getByRole('button', { name: /ver foto de pastilla de freno en grande/i }))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('img', { name: 'PASTILLA DE FRENO' })).toHaveAttribute('src', '/grande-2.jpg')
    expect(within(dialog).getByText('2 / 3')).toBeInTheDocument()
  })

  it('el título es la descripción del primer equivalente con stock, sin su código', () => {
    const [fricRot, cobreq] = box.alternatives
    render(
      <ArticleCard
        box={{
          ...box,
          description: '5404',
          details: ['API GL-5', 'Grupo alternativo 5404'],
          alternatives: [
            { ...fricRot, description: 'PASTILLA SIN STOCK', stock: { GUA: 0 } },
            { ...cobreq, description: 'N-1037 - PASTILLA COBREQ', stock: { DEP: 3 } },
          ],
        }}
        warehouses={warehouses}
        query=""
      />,
    )
    expect(screen.getByRole('heading', { name: 'PASTILLA COBREQ' })).toBeInTheDocument()
    expect(screen.queryByText('API GL-5')).not.toBeInTheDocument()
    expect(screen.queryByText('Grupo alternativo 5404')).not.toBeInTheDocument()
  })

  it('sin equivalentes ni detalles usa la descripción como título y sin modelos no muestra la sección', () => {
    render(
      <ArticleCard
        box={{ ...box, details: [], compatibleModels: [], alternatives: [] }}
        warehouses={warehouses}
        query=""
      />,
    )
    expect(screen.getByRole('heading', { name: 'PASTILLA DE FRENO' })).toBeInTheDocument()
    expect(screen.queryByText('Modelos')).not.toBeInTheDocument()
  })

  it('sin modelos, los equivalentes siguen en su columna (precio y stock no se corren)', () => {
    render(<ArticleCard box={{ ...box, compatibleModels: [] }} warehouses={warehouses} query="" />)
    const list = screen.getByText('FRIC-ROT').closest('ul')!
    expect(list).toHaveClass('lg:col-start-4')
  })
})

describe('yearRange', () => {
  it('cubre todas las combinaciones', () => {
    expect(yearRange({ brandName: 'A', model: 'B', since: '2000', until: '2005' })).toBe('2000/2005')
    expect(yearRange({ brandName: 'A', model: 'B', since: '2000' })).toBe('desde 2000')
    expect(yearRange({ brandName: 'A', model: 'B', until: '2005' })).toBe('hasta 2005')
    expect(yearRange({ brandName: 'A', model: 'B' })).toBeNull()
  })

  it('con doble clic en el código de la cajita o de un equivalente pide abrir su ficha', async () => {
    const onOpenDetail = vi.fn()
    const user = userEvent.setup()
    render(<ArticleCard box={box} warehouses={warehouses} query="" onOpenDetail={onOpenDetail} />)

    await user.dblClick(screen.getByRole('button', { name: 'Ver la ficha de 1' }))
    await user.dblClick(screen.getByRole('button', { name: 'Ver la ficha de N-1037' }))
    expect(onOpenDetail.mock.calls).toEqual([['1'], ['N-1037']])
  })

  it('resalta el precio del equivalente que lleva más de 30 días sin cambios', () => {
    const old = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString()
    const stale = { ...box, alternatives: [{ ...box.alternatives[0], priceUpdatedAt: old }, box.alternatives[1]] }
    render(<ArticleCard box={stale} warehouses={warehouses} query="" />)

    expect(screen.getByText('$ 28.900')).toHaveClass('bg-butter')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Precio sin modificar hace 40 días')
    expect(screen.getByText('$ 22.100')).not.toHaveClass('bg-butter')
  })
})
