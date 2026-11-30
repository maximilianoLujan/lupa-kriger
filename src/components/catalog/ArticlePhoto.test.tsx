import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import logo from '../../assets/logo.jpg'
import { ArticlePhoto } from './ArticlePhoto'

describe('ArticlePhoto', () => {
  it('sin URL muestra el logo del cliente y no se puede abrir en grande', () => {
    render(<ArticlePhoto alt="Pastilla" />)
    expect(screen.getByRole('img', { name: 'Pastilla' })).toHaveAttribute('src', logo)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('con URL muestra la foto', () => {
    render(<ArticlePhoto src="/foto.jpg" alt="Pastilla" />)
    expect(screen.getByRole('img', { name: 'Pastilla' })).toHaveAttribute('src', '/foto.jpg')
  })

  it('si la foto falla al cargar, cae al logo', () => {
    render(<ArticlePhoto src="/rota.jpg" alt="Pastilla" />)
    fireEvent.error(screen.getByRole('img', { name: 'Pastilla' }))
    expect(screen.getByRole('img', { name: 'Pastilla' })).toHaveAttribute('src', logo)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('al tocar la foto se abre en grande con la URL completa y se cierra con Cerrar', async () => {
    const user = userEvent.setup()
    render(<ArticlePhoto src="/thumb.jpg" fullSrc="/grande.jpg" alt="Pastilla" />)
    const open = screen.getByRole('button', { name: 'Ver foto de Pastilla en grande' })

    await user.click(open)
    const dialog = screen.getByRole('dialog', { name: 'Foto de Pastilla' })
    expect(within(dialog).getByRole('img', { name: 'Pastilla' })).toHaveAttribute('src', '/grande.jpg')

    await user.click(within(dialog).getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(open).toHaveFocus()
  })

  describe('con varias fotos', () => {
    const photos = [1, 2, 3].map((n) => ({ url: `/grande-${n}.jpg`, thumbUrl: `/thumb-${n}.jpg` }))
    const thumb = () => screen.getByRole('img', { name: 'Pastilla' })

    it('muestra la primera con flechas e indicador, y carga solo la que se ve', () => {
      render(<ArticlePhoto photos={photos} alt="Pastilla" />)
      const carousel = screen.getByRole('group', { name: 'Fotos de Pastilla' })
      expect(within(carousel).getAllByRole('img')).toHaveLength(1)
      expect(thumb()).toHaveAttribute('src', '/thumb-1.jpg')
      expect(within(carousel).getByText('1 / 3')).toBeInTheDocument()
      expect(within(carousel).getByRole('button', { name: 'Foto anterior' })).toBeInTheDocument()
      expect(within(carousel).getByRole('button', { name: 'Foto siguiente' })).toBeInTheDocument()
    })

    it('las flechas pasan de una a otra, dando la vuelta, sin abrir el visor', async () => {
      const user = userEvent.setup()
      render(<ArticlePhoto photos={photos} alt="Pastilla" />)

      await user.click(screen.getByRole('button', { name: 'Foto siguiente' }))
      expect(thumb()).toHaveAttribute('src', '/thumb-2.jpg')
      expect(screen.getByText('2 / 3')).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Foto anterior' }))
      await user.click(screen.getByRole('button', { name: 'Foto anterior' }))
      expect(thumb()).toHaveAttribute('src', '/thumb-3.jpg')
      expect(screen.getByText('3 / 3')).toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('el clic en la imagen abre el visor en la foto que se está viendo, con sus flechas', async () => {
      const user = userEvent.setup()
      render(<ArticlePhoto photos={photos} alt="Pastilla" />)
      await user.click(screen.getByRole('button', { name: 'Foto siguiente' }))

      await user.click(screen.getByRole('button', { name: 'Ver foto de Pastilla en grande' }))
      const dialog = screen.getByRole('dialog', { name: 'Foto de Pastilla' })
      expect(within(dialog).getByRole('img', { name: 'Pastilla' })).toHaveAttribute('src', '/grande-2.jpg')
      expect(within(dialog).getByText('2 / 3')).toBeInTheDocument()

      await user.click(within(dialog).getByRole('button', { name: 'Foto siguiente' }))
      expect(within(dialog).getByRole('img', { name: 'Pastilla' })).toHaveAttribute('src', '/grande-3.jpg')
    })

    it('si una foto falla muestra el logo en esa y se puede seguir a las demás', async () => {
      const user = userEvent.setup()
      render(<ArticlePhoto photos={photos} alt="Pastilla" />)
      fireEvent.error(thumb())
      expect(thumb()).toHaveAttribute('src', logo)
      expect(screen.queryByRole('button', { name: /ver foto/i })).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Foto siguiente' }))
      expect(thumb()).toHaveAttribute('src', '/thumb-2.jpg')
    })

    it('una lista de una sola foto se ve como siempre, sin flechas', () => {
      render(<ArticlePhoto photos={photos.slice(0, 1)} alt="Pastilla" />)
      expect(thumb()).toHaveAttribute('src', '/thumb-1.jpg')
      expect(screen.queryByRole('button', { name: 'Foto siguiente' })).not.toBeInTheDocument()
      expect(screen.queryByText('1 / 1')).not.toBeInTheDocument()
    })
  })

  it('sin URL completa, el visor abre la misma foto', async () => {
    const user = userEvent.setup()
    render(<ArticlePhoto src="/foto.jpg" alt="Pastilla" />)
    await user.click(screen.getByRole('button', { name: /ver foto/i }))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('img', { name: 'Pastilla' })).toHaveAttribute('src', '/foto.jpg')
  })
})
